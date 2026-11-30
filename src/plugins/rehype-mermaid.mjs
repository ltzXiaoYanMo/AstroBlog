import { h } from "hastscript";
import { visit } from "unist-util-visit";
import {
	DIAGRAM_CONTAINER,
	DIAGRAM_WRAPPER,
	MERMAID_CONTAINER,
	MERMAID_ERROR,
	MERMAID_FALLBACK_CODE,
	MERMAID_SVG_DARK,
	MERMAID_SVG_LIGHT,
	MERMAID_WRAPPER,
} from "./utils/diagramConstants.js";
import { extractText } from "./utils/extractText.js";

/**
 * 构建期使用的 merman Node 引擎（懒加载单例）。
 *
 * merman 0.11 起 `@mermanjs/web` 仅支持浏览器主线程 / Web Worker，
 * 服务端渲染必须使用 `@mermanjs/node`（Rust 原生绑定）。
 * 这里用动态 import + 惰性初始化，避免在没有图表的项目里加载原生模块，
 * 也避免原生模块加载失败时直接中断 Astro 配置文件的加载。
 *
 * @type {Promise<import("@mermanjs/node").MermanEngine> | null}
 */
let enginePromise = null;

function getEngine() {
	if (!enginePromise) {
		enginePromise = import("@mermanjs/node").then(({ createNodeEngine }) =>
			createNodeEngine(),
		);
		// 初始化失败后允许下一次渲染重试，并把错误交给调用方渲染成错误块
		enginePromise.catch(() => {
			enginePromise = null;
		});
	}
	return enginePromise;
}

/**
 * 移除 SVG 内联 style 中的 max-width 限制，
 * 使图表能根据容器宽度自适应缩放
 */
function removeSvgMaxWidth(svg) {
	return svg.replace(/(<svg[^>]*style="[^"]*?)max-width:\s*[^;]+;?/, "$1");
}

/**
 * 在构建时将 Mermaid 源码渲染为浅色和深色两套静态 SVG
 *
 * @param {import("@mermanjs/node").MermanEngine} engine - merman Node 引擎
 * @param {string} mermaidCode - Mermaid 图表源码
 * @param {{ lightTheme: string, darkTheme: string }} themeConfig - 主题预设名
 * @param {number} diagramIndex - 当前文档中的图表序号
 * @returns {Promise<{ lightSvg: string, darkSvg: string }>}
 */
async function buildMermaidSvgs(engine, mermaidCode, themeConfig, diagramIndex) {
	// 0.11 起主题选择位于顶层 theme（旧的 host_theme 选项组已移除）。
	// 预设名已自带 appearance（如 editor-light / one-dark），再显式传 appearance
	// 会在与预设不匹配时报错，因此只传 preset。
	const render = (themeName, suffix) =>
		engine.renderSvg(mermaidCode, {
			optionsJson: JSON.stringify({
				theme: { preset: themeName },
				svg: {
					diagram_id: `mermaid-${diagramIndex}-${suffix}`,
					pipeline: "parity",
				},
			}),
		});

	const lightSvg = await render(themeConfig.lightTheme, "light");
	const darkSvg = await render(themeConfig.darkTheme, "dark");

	return {
		lightSvg: removeSvgMaxWidth(lightSvg),
		darkSvg: removeSvgMaxWidth(darkSvg),
	};
}

/**
 * @param {object} [options] - 配置选项
 * @param {string} [options.lightTheme] - 亮色主题预设名
 * @param {string} [options.darkTheme] - 暗色主题预设名
 */
export function rehypeMermaid(options = {}) {
	const themeConfig = {
		lightTheme: options.lightTheme || "editor-light",
		darkTheme: options.darkTheme || "editor-dark",
	};

	return async (tree) => {
		/** @type {import("hast").Element[]} */
		const diagrams = [];

		visit(tree, "element", (node) => {
			if (
				node.tagName !== "div" ||
				!node.properties?.className?.includes("mermaid-container")
			) {
				return;
			}
			diagrams.push(node);
		});

		if (diagrams.length === 0) {
			return;
		}

		let diagramIndex = 0;

		for (const node of diagrams) {
			// 优先使用 data-mermaid-code 属性，为空时从子节点文本提取（MDX 兼容）
			let mermaidCode = node.properties["data-mermaid-code"] || "";
			if (!mermaidCode) {
				mermaidCode = extractText(node).trim();
			}

			let lightSvg;
			let darkSvg;
			try {
				const engine = await getEngine();
				({ lightSvg, darkSvg } = await buildMermaidSvgs(
					engine,
					mermaidCode,
					themeConfig,
					diagramIndex,
				));
				diagramIndex += 1;
			} catch (e) {
				const preview =
					mermaidCode.length > 200
						? `${mermaidCode.slice(0, 200)}…[truncated]`
						: mermaidCode;
				if (process.env.NODE_ENV === "development") {
					console.error("[rehype-mermaid] 渲染失败:", e, preview);
				} else {
					console.error(
						"[rehype-mermaid] 渲染失败:",
						e instanceof Error ? e.message : String(e),
					);
				}
				node.properties = {
					class: `${DIAGRAM_CONTAINER} ${MERMAID_CONTAINER}`,
				};
				node.children = [
					h("div", { class: MERMAID_ERROR }, [
						h("p", {}, "Mermaid 图表渲染失败，请检查图表语法是否正确"),
						h("pre", { class: MERMAID_FALLBACK_CODE }, mermaidCode),
					]),
				];
				continue;
			}

			// 替换为静态 SVG（浅色 + 深色双版本，CSS 控制显示）
			node.properties = { class: `${DIAGRAM_CONTAINER} ${MERMAID_CONTAINER}` };
			node.children = [
				h("div", { class: `${DIAGRAM_WRAPPER} ${MERMAID_WRAPPER}` }, [
					h("div", { class: MERMAID_SVG_LIGHT }, [
						{ type: "raw", value: lightSvg },
					]),
					h("div", { class: MERMAID_SVG_DARK }, [
						{ type: "raw", value: darkSvg },
					]),
				]),
			];
		}
	};
}
