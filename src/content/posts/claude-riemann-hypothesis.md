---
title: Claude 据称证明了黎曼猜想，然后被打假。但是打假又被打假？ —— Claude 与黎曼猜想
description: Claude 已被证明了黎曼猜想……了吗？
published: 2026-12-04
category: 技术分享
tags:
  - 技术分享
slug: claude-riemann-hypothesis
zhihu-title: Claude 据称证明了黎曼猜想，然后被打假。但是打假又被打假？ —— Claude 与黎曼猜想
zhihu-topics: []
zhihu-link: https://zhuanlan.zhihu.com/p/2112330184691138949
---
**本文部分公式、理论采用 AI 辅助校对；关键结论仍应以原始材料和独立复核为准。**

AI协作名单（采样优先级排名）：[ChatGPT](https://www.chatgpt.com)、[DeepSeek](https://chat.deepseek.com)、[Claude](https://claude.ai)
# 数据来源

数学作为理科的最基础，数据与证明是最为重要的，以下是数据来源：

[The Guardian：Two groups verify mathematician’s claim](https://www.theguardian.com/technology/2026/nov/21/anthropic-riemann-hypothesis-solved-claude-ai?utm_source=chatgpt.com)

[Associated Press：Anthropic worker claims to have solved a Holy Grail](https://apnews.com/article/4fe8b69a891f160f9e7f0c85af8c55c8?utm_source=chatgpt.com)

[IEEE Spectrum：AI proof raises questions about mathematical proof](https://spectrum.ieee.org/riemann-ai-proof?utm_source=chatgpt.com)

[Michael Rubinstein：Alpöge/Claude proof 的复核与说明](https://math.uwaterloo.ca/~mrubinst/alpoge_claude_grh/)

# TL;DR 一句话解释

Anthropic 技术人员 Levent Alpöge 声称在 Claude 协助下找到了黎曼猜想（以及广义黎曼猜想）的证明，并发布了 Lean 形式化代码；截至本文写作时，相关代码已有机器复核报告，但这不等于“Claude 已被证明了黎曼猜想”，读者仍应区分形式化陈述、依赖的公理与数学界的独立审查。

# 事情的开端

Anthropic 的技术人员 Levent Alpöge 于 2026 年 11 月 20 日在个人网站发布说明，称自己在 Claude 协助下找到了黎曼猜想的证明。这里的“找到”是作者的表述，不应改写成已经得到数学界公认的定理。

> Levent Alpöge, a member of the company’s technical staff, made the announcement Friday by way of a four-page explanation posted on his website. He said that he believes by working with Claude, he has found a proof of the Riemann Hypothesis.
> 
> Levent Alpöge 是该公司的技术人员之一。他在星期五于个人网站发布了一份四页说明，表示自己通过与 Claude 合作找到了黎曼猜想的一个证明；这仍是作者的主张。

## 黎曼猜想是什么？

黎曼猜想断言：黎曼 ζ 函数的所有“非平凡零点”在复平面上的实部都等于 1/2。它由黎曼于 1859 年提出；在本文所讨论的事件之前，它仍是未解决问题。

他的公式为：

$$
\begin{aligned}
&\zeta(s)=\sum_{n=1}^{\infty}\frac{1}{n^s}=\prod_{p\ \mathrm{prime}}\frac{1}{1-p^{-s}},\qquad \mathrm{Re}(s)>1 \\[0.8em]
&\zeta(s)=2^s\pi^{s-1}\sin\left(\frac{\pi s}{2}\right)\Gamma(1-s)\zeta(1-s) \\[0.8em]
&\xi(s)=\frac12s(s-1)\pi^{-s/2}\Gamma\left(\frac{s}{2}\right)\zeta(s) \\[0.8em]
&\xi(s)=\xi(1-s) \\[0.8em]
&\zeta(s)=0\quad\text{的平凡零点为 }s=-2,-4,-6,\ldots \\[0.8em]
&0<\operatorname{Re}(s)<1\quad\text{（临界带）} \\[0.8em]
&\operatorname{Re}(\rho)=\frac12\quad\text{（黎曼猜想的断言）} \\[0.8em]
&\rho=\frac12+it,\qquad t\in\mathbb{R} \\[0.8em]
&\zeta(\rho)=0,\quad 0<\operatorname{Re}(\rho)<1\Longrightarrow\operatorname{Re}(\rho)=\frac12\quad\text{（黎曼猜想）} \\[0.8em]
&\pi(x)=\operatorname{Li}(x)+O\left(\sqrt{x}\log x\right)\quad\text{（在 RH 下成立）} \\[0.8em]
&\operatorname{Li}(x)=\int_2^x\frac{dt}{\log t}
\end{aligned}
$$

~~是的，我看着也头大~~，让我们一步一步解释这些公式各自表达什么。
$$
\zeta(s)=\sum_{n=1}^{\infty}\frac{1}{n^s}
$$
这是一个黎曼 $\zeta$ 函数，先别急，黎曼猜想还未在此刻介入。

它是在收敛范围内对所有正整数的倒数幂求和，从而定义出的数学函数。

例如 $s = 2$ 时，它写成
$$
\zeta(2)=
\frac{1}{1^2}+
\frac{1}{2^2}+
\frac{1}{3^2}+
\frac{1}{4^2}+\cdots
$$
它的值则约等于
$$
\zeta(2) \approx \frac{\pi^2}{6}
$$
也就是说，无穷多个正整数平方的倒数加起来，恰好等于圆周率平方的六分之一。

但凭啥和素数有关系呢？这个时候我们得讲另外一个公式
$$
\zeta(s)=
\prod_{p\text{ 为素数}}
\frac{1}{1-p^{-s}}
$$
$\prod$就是连乘符号，同理，上面的$\sum$就是连加

展开来：
$$
\zeta(2)= \frac{1}{1-\frac{1}{2^2}} \times \frac{1}{1-\frac{1}{3^2}} \times \frac{1}{1-\frac{1}{5^2}} \times\cdots
$$
左边是对所有正整数的 $n^{-s}$ 求和；右边则是遍历所有素数的连乘。两者在 $\mathrm{Re}(s)>1$ 时相等。
这就是欧拉乘积公式；它说明整数的乘法结构（素数分解）如何进入 ζ 函数。

而这个公式的发明者，就是欧拉。

~~青春没有售价，学欧拉初中数学~~

既有求和形式，也有连乘形式；这里只是帮助直观理解，严格推导仍需要复分析与解析数论。

黎曼进一步把 ζ 函数延拓到复数变量领域。

$$
s=\sigma+it
$$
好OK，接下来就是黎曼猜想最核心的内容

**当 $\zeta(s)$ 等于零时，$s$ 会是什么？**

这些解叫作 ζ 函数的零点。

其中有一类特殊的零点叫作非平凡零点。

所以，黎曼猜想认为，**所有非平凡零点的实部都是 1/2。**
$$
\operatorname{Re}(s)=\frac{1}{2}
$$
### 与密码学的真实关系

黎曼猜想与素数分布、解析数论中的误差项有关，但目前没有已知结果表明：证明或否证 RH 就能直接攻破 RSA。RSA 的安全性主要依赖大整数分解问题的计算困难；现实中的 TLS 也广泛使用 ECDHE、ECDSA、Ed25519 等方案，因此“几乎所有网站都在用 RSA”并不准确。

下面的例子只用于说明一般的整数分解，不把它冒充成 RSA 参数。

#### 大整数分解问题

我们先来做一个假设

$$
p, q
$$

这两个未知数被称为因数，让我们"自创"一个公式
$$
N = p \times q
$$
把$N$设为：
$$ N=1{,}145{,}141{,}919{,}810 $$

对它进行分解，可以得到
$$
1{,}145{,}141{,}919{,}810
=2\times 3^2\times 5\times 7\times 101^2\times 178{,}187
$$
如果希望把它写成两个大小比较接近的因数，可以把已知的小因子组合起来：
$$
1{,}145{,}141{,}919{,}810=1{,}069{,}122\times 1{,}071{,}105
$$
其中
$$
1{,}069{,}122=2\times3\times178{,}187,\qquad
1{,}071{,}105=3\times5\times7\times101^2
$$

现在假设只知道 $N$，不知道右侧的两个因数，再尝试把它们找出来。

如果你不靠计算器或者计算机什么东西硬算出来，~~要么你就是知道这个梗要么你就是在吹b~~

RSA 的经典安全性假设之一，是大整数分解在适当参数下具有计算困难性；不过实际协议还涉及密钥长度、填充、实现和密钥管理等环节。换句话说，即使 RH 被证明，也不会直接动摇现有密码体系——但它在数学界掀起的波澜，可一点也不小。

# 理清时间线

## 8 月的一次尝试

在最初开始（2026 年 8 月 10 日），Anthropic，也就是我们俗称的A出。
他们颁布了一篇文章，[Learning more about Claude's mathematical capabilities（作者译：了解更多关于 Claude 数学能力）](https://www.anthropic.com/research/riemann-zeta)

单看题眼，~~感觉卖小单睾的达里奥又开始宣传它的Claude大小姐来了~~。
但细看不对劲，你告诉我你取得黎曼猜想极大进展了？

> Claude did take a real stab, but as you might have expected if you’re familiar with the difficulty of the task (the Riemann hypothesis dates back to 1859 and has a [million-dollar bounty](https://www.claymath.org/millennium-problems/)), it didn’t succeed. Nevertheless, during its attempt, it unexpectedly made strides on a related problem.
> Claude 它认真的思考了一下，若你知道这个难度有多大（黎曼猜想可追溯至 1859 年，而且悬赏一百万美元），虽然它并未成功。尽管如此，在尝试过程中，它意外地在一个相关问题上取得了进展。

具体可以去看原文，我们不赘述。

## 重大申明

时间过得很快，到了 2026 年 11 月 20 日。A出的一位数学家，也就是我们上文提到的 Levent Alpöge，他在博客上发了四页说明，为之轰动——他声称这一方法还解决了**广义黎曼猜想**。

随后，Mathlib 社区和 Lean FRO 对相关 Lean 代码进行了形式化层面的检查，确认代码能够通过 Lean 内核的验证。但这只能说明代码在当前形式系统和给定定义下类型检查通过，不能单独说明它已经证明了数学界通常所理解的完整黎曼猜想。

> On Saturday afternoon, two organizations [announced](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/) that they had independently verified Alpöge’s claim after reviewing the programming language he used to share the solution.
> 周六下午，两个机构宣布，在审阅了 Alpöge 用于分享该解答的编程语言后，他们已独立验证了 Alpöge 的说法。


## 异议！

<https://philpapers.org/archive/NIEIOT-2.pdf>

> 我！J. L. Nielsen！对你的申明提出异议！

他的核心主张是**Alpöge 用 Lean 4 形式化声称证明的黎曼猜想（RH）是无效的，因为它最终只是一个同义反复（tautology）**
### anyGeometry

首先，网上都提到的一点：`anyGeometry`，永远只会返回True。

但是只告诉你有，没给你看源代码，在这里给你放。
位置在`Development/AbelianVarietyTheory/Definitions/AutomorphicMembership/OverIx.lean`
```lean
abbrev GeoP : Type 1 := \forall D : D7, Formalism.L2.Pj.Core D \to DivX D \to Prop
def geoOf (Q : \forall D : D7, GlobalTheory.ShFam.KitClass D) : GeoP := fun D J X =>
(\exists c : \mathbb{N}, 0 < c \land GlobalTheory.ShFam.IsGeoOf (Q D) J c X)
\land GlobalTheory.ShFam.Pad.HasTrueSurf X
def anyGeometry : GeoP := fun _ _ _ => True
```

> Because anyGeometry := fun _ _ _ => True, this
input accepts every proposed geometric datum without checking geometry. Separately, hypsE_2 in
EveryCharacterE.lean also passes geoCl anyGeometry, though it is not the witness on the final
everyCharacter route. Across the release, anyGeometry occurs 118 times in 24 files.

> 因为 `anyGeometry` 的定义是 `fun _ _ _ => True`（即一个忽略所有参数并直接返回 `True` 的函数），所以这段输入会接受任何被提议的几何数据，而完全不去检查其几何性质。
> 另外，在 `EveryCharacterE.lean` 文件中，`hypsE_2` 也传递了 `geoCl anyGeometry`，尽管它并不是最终 `everyCharacter` 路径上的那个见证者（witness）。
> 在整个发布版本中，`anyGeometry` 共出现在 24 个文件、118 处地方。

几何内确实有假设，但也只是存在

> The row-side geometry. Holds R F first arises in exists_pre2_of_fine_of_resChar_mem
(ConstructionStartingChoicesOfFineAdelicData.lean, line 217) from WeightCaseCondition
(NonzeroPlacesOverPrimesLifts.lean, line 102):

> 行侧几何（row-side geometry）的 `Holds R F` 条件，最早出现在 `exists_pre2_of_fine_of_resChar_mem` 中（位于 `ConstructionStartingChoicesOfFineAdelicData.lean` 文件的第 217 行），该条件源自 `WeightCaseCondition`（位于 `NonzeroPlacesOverPrimesLifts.lean` 文件的第 102 行）：

```lean
def WeightCaseCondition : Prop := StepW Start fun K B f T w => \forall \ldots (z : Dat \ldots),
GrpTrue Z.N f \to GrpAt (w.st Z) w.I \to DV.KapDef (w.D Z) \to z.R.toRealDat.ExAt \to
GlobalTheory.RealGeo.InGeo z.geo \to CoreP z \to \ldots \to Holds z.R z.F
```

### Nielsen 的进一步质疑：三个桥接机制是否真正发挥了作用？

他证明要求这必须是“从两个侧面观察的同一个几何对象”，但是所有三种桥接机制都**未能将它们连接起来**

- 从格（lattice）到截面（sections）的映射 `iMj` 是一个零映射（zero map）。
- 将除子数据（divisor datum）与 Shimura 族绑定在一起的证书 `GeoTiedP`，是通过 `tiedX_fl` 建立在 `divXFl` 之上的。
- 用于提取该绑定关系的推论的引理 `GeoTiedP.geoTied` 和 `GeoTiedP.formsTieX`，从未被调用过。

简单来说，这些约束要么形同虚设，要么从未被真正使用。用他的话说：

> The predicate is never opened. GeoCl appears on only seven lines in the entire release—exclusively in its definition and constructor calls. No proof performs case analysis or induction on it.

 > 该谓词从未被展开（opened）。在整个发布版本中，`GeoCl` 仅出现在 7 行代码里——而且全部局限于它的定义和构造器（constructor）调用。没有任何证明过程对它进行过情况讨论（case analysis）或归纳（induction）。

### 那为什么 Lean 的检查器能过呢？

> Lean accepts the construction because its kernel verifies only that the unfolded term matches its declared type—not that a field named "geometry" represents an independent geometry, that "height" was measured from it, or that copied data provide independent evidence. Because the definitions make the fields inhabitable, assign the desired formula, and reduce equalities to reflexivity, ordinary definitions and lemmas suffice to typecheck the term; the absence of extra axioms, sorry, or kernel errors does not supply the missing mathematical content.
> 
> Lean 之所以接受这种构造，是因为它的内核（kernel）只验证展开后的项（unfolded term）是否与其声明的类型匹配——它并不会去验证名为 "geometry" 的字段是否真的代表一个独立的几何对象，"height" 是否真的由该对象测量得出，或者复制的数据是否提供了独立的证据。
>只要这些定义能让字段有值（inhabitable）、能赋予所需的公式，并且能将等式化简为自反性（reflexivity），那么仅靠普通的定义和引理就足以让该项通过类型检查。但请注意，没有额外的公理、没有使用 `sorry`（占位符）、也没有内核报错，并不代表它自动补全了缺失的数学内容。

## 但是！还有反转！

<https://github.com/ArtificialZeng/Riemann-hypothesis-Auditing>

一篇**驳斥“Alpöge 黎曼猜想证明无效”这一论断的文章**被端上台面，同时针对这篇论文的调查也涌现了出来。

<https://jessesingal.substack.com/p/the-strange-dark-tale-of-the-woman>

在 GitHub 中，Zeng：也就是项目维护者，他指出了
- 被质疑的恒真谓词只影响证明依赖树中的一小部分（当然，关键不在占比，而在它是否位于最终定理的依赖路径上，见下文分析）。
- 核心计算仍然依赖大量其他数学定理。
- 最终定理不是一个简单的恒等式。
- Nielsen 的结论并不能从这些代码现象推出。

## 争议究竟发生在哪里？

看到这里，最容易产生的误解是：一方说“Lean 检查通过”，另一方说“代码中存在恒真谓词”，于是数学家们只能二选一——要么相信这是一个完整证明，要么认为这完全是骗局。

但实际情况没有这么简单。

这场争议至少可以拆成三个不同层次的问题：

1. Lean 内核是否接受了这段代码？
2. 代码所表达的命题，是否真的等价于通常意义上的黎曼猜想？
3. 代码中使用的定义、假设和数学对象，是否具有作者声称的数学含义？

第一个问题主要是形式系统的问题。只要代码通过了 Lean 内核的检查，就可以确认它符合 Lean 当前的类型规则和逻辑规则。

第二个问题是形式化建模的问题。即使代码完全没有使用 `sorry`，也可能存在“形式化的命题没有准确表达原命题”的情况。证明一个写错了、写弱了、或者貌似更强但含义失真的命题，和证明原本想证明的数学命题，并不是一回事。

第三个问题则更接近数学审查。一个叫作 `geometry` 的字段，是否真的表示几何对象？一个叫作 `height` 的量，是否真的来自相应的几何结构？这些名称本身不会赋予变量数学意义，真正重要的是定义、约束和它们在证明中的使用方式。

因此，Lean 的验证结果很重要，但它解决的是“这段形式化代码是否符合系统规则”，而不是自动解决“这段代码是否忠实表达了数学家心中的黎曼猜想”。

## `anyGeometry` 是否足以推翻整个证明？

从代码审计的角度看，发现这样的定义当然值得警惕：

```lean
def anyGeometry : GeoP := fun _ _ _ => True
```
它的含义是：无论输入什么对象，只要调用这个谓词，结果都直接为 `True`。

如果最终证明确实依赖了这个谓词，并且依赖方式足以让关键结论在没有真实几何内容的情况下成立，那么这会严重削弱证明的数学解释。

但反过来，仅仅发现 `anyGeometry` 存在，也不能自动推出整个证明必然无效。还需要进一步回答：

- 它是否位于最终定理的实际依赖路径上？
- 它是否只是某个未使用的辅助定义？
- 后续定理是否重新加入了足够强的约束？
- 最终结论是否仍然依赖其他独立的数学结构？
- 相关对象是否在别的文件或定理中被真正展开和使用？

这也是为什么目前的争论不能只靠搜索某个关键词来结束。需要对最终定理的依赖树、定义展开、假设列表和关键引理逐层检查。

# 现在的情况

虽然 Lean 标识是通过，现在是还原为传统数学推理

数学家现在面对的不是一篇普通论文，而是一个包含约 17.4 million 行 Lean 代码、175,187 个源文件的形式化数学工程。

你要知道，这一大堆还是 Claude 写的。~~谁也不好说Claude会不会往里面塞史山也不好说~~

[Recombining earlier mathematics in an AI-assisted proof: The Alpöge-Claude Lean proof of the Riemann hypothesis - 使用 AI 辅助重组数学：Alpöge 和 Claude 的黎曼猜想证明](https://arxiv.org/abs/2612.00887)

在这个月的第一天，数学家们发布了一篇新的论文，也就是研究：

- Claude 究竟创造了全新的数学方法，还是把过去数十年甚至更久的数学成果重新组合起来？

我推测概率更大的是后者——但这仍是猜测：审查的 58 个步骤未必覆盖全部证明，而且“每一步都用到已有技术”并不排除全新的组合方式本身就是创新。

> Each of the 58 steps we examined in the Alpöge–Claude Lean 4 proof uses at least one
substantive technique documented before the proof appeared.

> 在我们审查的 Alpöge 与 Claude 基于 Lean 4 的黎曼猜想证明的 58 个步骤中，每一个都至少使用了一种在该证明**发表前已有文献记载的实质性技术**。 
## 当前能否称为“证明了黎曼猜想”

在一个没有硝烟的数学战场中，我们能所知以下信息：
- Alpöge 确实公开了相关说明和 Lean 代码；
- 代码可以在指定环境下进行形式化检查；
- 代码审计者确实发现了值得讨论的定义和依赖路径；
- 也有人针对这些质疑进行了反驳和进一步审计。
但问题是：
- 确实公开了，它是不是真的？
- 在一大堆证明，然后被反驳，反驳论文又被反驳。我们所知的信息还缺了多少？


我们都需要去用时间来证明，还有无数的数学家们。

而我们需要思考的是：

> 当 AI 能够生成越来越长、越来越复杂、并且能够通过形式检查的数学代码时，我们应该如何判断它究竟证明了什么？