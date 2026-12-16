---
title: A 股开盘前，昨晚的世界发生了什么？
title_em: 昨晚
slug: global-market-brief
kind: why
module: global-market-brief
series: global-market-brief
themes:
  - 全球市场
  - 隔夜外盘
  - 方法论
question: 隔夜外盘到底会不会影响今天的 A 股？
thesis: 外盘不是答案；口径、时间和传导链，才是开盘前能用的信息。
why: 全球行情到处都是，但时间不对齐、品种对不上、结论没有传导链；我们想把隔夜市场做成开盘前能用的背景。
summary: 77 个品种、四个分数和一套时间口径。它不告诉你今天涨跌，只告诉你开盘前该看什么。
published_at: 2026-12-16
updated_at: 2026-12-16
data_as_of: 2026-12-16
boundary: 本文仅介绍方法与环境背景，不构成投资建议；行情有延迟，分数不是涨跌概率。
cover: /articles/assets/global-market-brief-cover.png
status: active
format: html
hero_art: global-market-brief
reading_time: 11
toc:
  - { id: gap, label: 拼图 }
  - { id: caliber, label: 口径 }
  - { id: scores, label: 分数 }
  - { id: volatility, label: 水位 }
  - { id: profile, label: 档案 }
  - { id: accidents, label: 事故 }
  - { id: boundary, label: 边界 }
related:
  - national-team
---

<style>.article .figure::after { content: "GM"; }</style>

<main class="article">
  <div class="wrap">
    <div class="intro">
      <p class="lead">早上 8:30，A 股还没开盘，世界已经跑了一整夜。</p>
      <p>屏幕上的数字在滚动：纳指、标普、VIX、黄金、原油、离岸人民币、恒生、日经、台积电。手机推送说「美股大跌」，群里说「今天 A 股完了」，也有人只看了一眼纳指，就决定开盘要不要动手。</p>
      <p>我们想问三个更基本的问题：这些数字是几点的？哪个是昨晚，哪个是上一交易日？它和 A 股之间，到底隔着哪几层传导？</p>
      <p>「全球市场简报」不是又一个行情表。它想做的，是在开盘前，把「世界」翻译成 A 股能读的几条线索。</p>
    </div>
  </div>

  <div class="wrap article-wrap">
    <section class="chapter" id="gap" aria-labelledby="gap-title">
      <div class="rail" aria-hidden="true"><span class="num">壹</span><span class="lab">拼图</span></div>
      <div class="prose">
        <h2 id="gap-title">你看到的全球市场，是一盘拼图</h2>
        <p>早上八点半，世界上至少有三个「今天」。</p>
        <p>美股冬令时 22:30 开盘、次日 05:00 收盘；港股 16:00 收盘；日经 14:00 收盘；美股期货近 24 小时交易；加密资产 7&times;24 从不停。它们被放进同一张卡片里，看上去像同一时刻的世界，其实每块表的指针都不一样。</p>
        <p>更隐蔽的是日期。行情表里的 <code>date</code> 是同步入库日期，不是最后成交日期。2026 年 10 月 23 日盘前，我们的报告曾把「上证指数下跌 1.55%」写成今日行情——那天 A 股还没开盘，那是上一交易日的收盘。</p>
        <p>还有品种。新闻里的「油价突破 113 美元」说的是布伦特，行情表里的 <code>CL=F</code> 是 WTI；<code>USDCNH=X</code> 是离岸人民币，<code>CNY=X</code> 是在岸；<code>^TNX</code> 是美债收益率，不是价格；<code>USDJPY=X</code> 急涨可能对应套息交易平仓，而不是「日元便宜了」。</p>
        <p>这些错误不会让页面报错。它们只会安静地把你带到一个错误结论上。</p>
        <p>所以我们做的第一件事，是把品种和口径收拢到一处：采集层覆盖 77 个品种，看板精选 57 个、分 12 组，分析层同样消费 57 个、按 13 类上下文组织；共享元数据里有 79 条品种档案，统一维护名称、交易所、币种、交易时段、一句话定位、对 A 股映射、方向语义和关联品种。</p>
        <p>分组不是摆设。港股/亚洲（恒生、恒生科技、国企指数、KOSPI、台湾加权、日经）和半导体龙头（台积电、ASML、美光、博通、ARM）是对 A 股开盘最直接的两组；AI 主题 ETF 只作情绪背景——我们实测过，控制 QQQ 之后，它们对 A 股次日没有增量解释力，偏相关不超过 0.09。把它们当「AI 板块隔夜信号」，是把同一个科技大盘因子换了个名字。</p>
      </div>
    </section>

    <section class="chapter" id="caliber" aria-labelledby="caliber-title">
      <div class="rail" aria-hidden="true"><span class="num">贰</span><span class="lab">口径</span></div>
      <div class="prose">
        <h2 id="caliber-title">四层口径，一次开盘前的阅读</h2>
        <p>一份能用的全球简报，至少要把四件事分开说清楚：现在是什么时间、数字有多新、判断是怎么算出来的、它和 A 股怎么连。</p>

        <figure class="figure" aria-labelledby="fig1-title">
          <div class="fig-head">
            <span class="fig-tag">图 1</span>
            <span class="fig-title" id="fig1-title">四层口径，一次开盘前的阅读</span>
          </div>
          <div class="signal-card">
            <div class="signal-top">
              <span class="label">从原始行情到 A 股语境</span>
              <div class="levels" aria-label="四层口径">
                <span class="level">时间</span><span class="level-sep">&rarr;</span>
                <span class="level">行情</span><span class="level-sep">&rarr;</span>
                <span class="level">量化</span><span class="level-sep">&rarr;</span>
                <span class="level is-high">传导</span>
              </div>
            </div>
            <ol class="evidence">
              <li>
                <span class="ev-no">01</span>
                <div class="ev-body"><b>时间：先问 A 股在哪个时段</b><p>查 <code>trade_calendar</code>，区分盘前 / 交易中 / 午间休市 / 已收盘 / 休市；休市日直接给出上一、下一交易日。提示词里写死：盘前不得写成「今日盘中」。</p></div>
                <span class="ev-th">交易时段<br>+ 交易日历</span>
              </li>
              <li>
                <span class="ev-no">02</span>
                <div class="ev-body"><b>行情：实时报价和日线是两条链路</b><p>批量快照约 5 分钟一轮，前端 60 秒轮询；指数本身约 1–6 秒，期货约有 10 分钟延迟。盘中那根当日 K 线用 forming bar 补齐，收盘后清空；日线每天补一次，周末也跑。</p></div>
                <span class="ev-th">spark 快照<br>+ forming bar</span>
              </li>
              <li>
                <span class="ev-no">03</span>
                <div class="ev-body"><b>量化：独立于 AI 的背景读数</b><p>宏观恐慌指数用 VIX 40%、OVX 20%、GVZ 20%、US10Y 20% 的 252 日分位合成 0–100；缺项重新归一，VIX 必需。AI 不可用时，这个背景仍然可读。</p></div>
                <span class="ev-th">252 日分位<br>0–100</span>
              </li>
              <li>
                <span class="ev-no">04</span>
                <div class="ev-body"><b>传导：不是每个品种都同权</b><p>港股/亚洲与半导体龙头是直接锚点；离岸人民币变动超过 0.2% 必须单独点出；WTI 与布伦特分开；AI 主题 ETF 只描述情绪，不单独推导板块方向。</p></div>
                <span class="ev-th">分组映射<br>+ 禁止清单</span>
              </li>
            </ol>
            <div class="replay" aria-label="一天里的时间线">
              <span class="replay-cap">时间线</span>
              <span>08:30 简报</span>
              <span>盘中 5 分钟</span>
              <span>15:00 A股收盘</span>
              <span>05:00 美股收盘</span>
              <span>06:30 日线</span>
            </div>
          </div>
          <p class="fig-note"><b>说明：</b>界面结构与规则来自产品实现；时间为北京时间，冬令时口径。报价延迟与同步周期以系统实际状态为准。</p>
        </figure>

        <p>把这四层拆开以后，很多争论会自然消失。比如「纳指涨了 1%，A 股为什么跌」——先看纳指是盘中还是收盘，再看期货有没有回落，再看离岸人民币和恒生科技，最后才谈板块映射。单因果的解释听起来顺，但大多数时候只是把一个复杂的夜晚压缩成了一句口号。</p>
      </div>
    </section>

    <section class="chapter" id="scores" aria-labelledby="scores-title">
      <div class="rail" aria-hidden="true"><span class="num">叁</span><span class="lab">分数</span></div>
      <div class="prose">
        <h2 id="scores-title">四个分数，各管一件事</h2>
        <p>我们保留了四个分数，但它们不是「看多看空」的投票器。</p>

        <figure class="figure" aria-labelledby="fig2-title">
          <div class="fig-head">
            <span class="fig-tag">图 2</span>
            <span class="fig-title" id="fig2-title">2026-12-16 08:30 盘前：一份示例快照</span>
          </div>
          <div class="score-grid cols-3">
            <div class="score-card">
              <span class="sc-label">国际冲击分</span>
              <span class="sc-num">70<em>/100</em></span>
              <p class="sc-note">越高表示外部扰动 / 风险冲击越强。</p>
            </div>
            <div class="score-card">
              <span class="sc-label">国内对冲分</span>
              <span class="sc-num">48<em>/100</em></span>
              <p class="sc-note">越高表示国内政策对冲力度越强。</p>
            </div>
            <div class="score-card is-accent">
              <span class="sc-label">净影响分</span>
              <span class="sc-num">43<em>/100</em></span>
              <p class="sc-note">50 为中性；高于 50 偏多，低于 50 偏空。</p>
            </div>
            <div class="score-card">
              <span class="sc-label">情绪分</span>
              <span class="sc-num">42<em>/100</em></span>
              <p class="sc-note">中性偏谨慎；对应报告里的 sentiment_mood。</p>
            </div>
            <div class="score-card">
              <span class="sc-label">A股开盘信号</span>
              <span class="sc-num">42.8<em>/100</em></span>
              <p class="sc-note">只反映隔夜外盘风险偏好，不含 A 股价格、政策和 IV。</p>
            </div>
            <div class="score-card is-muted">
              <span class="sc-label">宏观恐慌分 · 12-15</span>
              <span class="sc-num">67.7<em>恐惧</em></span>
              <p class="sc-note">VIX 高位（91.7% 分位），广义风险偏好收缩。</p>
            </div>
          </div>
          <ol class="formula-list" style="margin-top:14px">
            <li><b>净影响分</b><span>综合国际冲击与国内对冲，<em>50</em> 是中性锚；不是收益预期。</span></li>
            <li><b>开盘信号</b><span><em>50 + 四大美股期指涨跌幅均值 &times; 6</em>；VIX 上涨最多扣 15 分、下跌最多加 10 分；离岸人民币变动超过 0.2% 才计分，最多 &plusmn;6；最后限制在 0–100。</span></li>
            <li><b>宏观恐慌</b><span><em>&Sigma;（分项 252 日分位 &times; 权重）</em>；0 = 平静/贪婪，100 = 极度恐慌；看水平、1 日/5 日方向与分项共振，不是 VIX 绝对点数。</span></li>
          </ol>
          <p class="fig-note"><b>示例数据：</b>2026-12-16 08:30 盘前报告与 2026-12-15 宏观恐慌指数，来自系统当日结果；仅演示字段与读法，不构成对当日的评论或建议。</p>
        </figure>

        <p>国际冲击分回答「外面有多乱」，国内对冲分回答「里面接不接得住」，净影响分回答「合起来偏哪边」，开盘信号回答「只按隔夜外盘算，开盘偏冷还是偏暖」。</p>
        <p>宏观恐慌指数最容易被误读。它是 0–100 的相对位置，不是 VIX 的点数：恐慌分 67.7 不代表下跌概率 67.7%，只说明当前四个美国宏观指标在过去 252 个交易日里处在偏高的位置。看它要看三件事：水位、方向（1 日和 5 日变化）、以及分项是否共振。VIX 与 OVX 同时处于高位，才更像风险向广义市场传导；只有 VIX 高，多半是股市估值或利率在收缩。</p>
        <p>这也是为什么我们把它和 AI 拆开。AI 负责归纳和表达，量化分负责给出可复算的数字；模型出故障时，背景读数仍然在。</p>
      </div>
    </section>

    <section class="chapter" id="volatility" aria-labelledby="volatility-title">
      <div class="rail" aria-hidden="true"><span class="num">肆</span><span class="lab">水位</span></div>
      <div class="prose">
        <h2 id="volatility-title">把波动率翻译成日常语言</h2>
        <p>「沪深300 隐含波动率 14.8%」是一个没有体温的数字。它到底算高还是低？对应一天可能波动多少？</p>

        <figure class="figure" aria-labelledby="fig3-title">
          <div class="fig-head">
            <span class="fig-tag">图 3</span>
            <span class="fig-title" id="fig3-title">A 股波动率水位 · 30 日年化隐含波动率</span>
          </div>
          <div class="two-legs">
            <div class="leg-panel leg-a">
              <h4>三个指数的水位<span>数据日期 2026-12-15 · 四档：平静 / 正常 / 偏高 / 恐慌</span></h4>
              <div class="leg-rows">
                <div class="leg-row"><span class="leg-name">上证50</span><span class="leg-track"><span class="leg-fill" style="width:23.4%"></span></span><span class="leg-val">11.7% 平静</span></div>
                <div class="leg-row"><span class="leg-name">沪深300</span><span class="leg-track"><span class="leg-fill" style="width:29.6%"></span></span><span class="leg-val">14.8% 平静</span></div>
                <div class="leg-row"><span class="leg-name">中证1000</span><span class="leg-track"><span class="leg-fill" style="width:52.4%"></span></span><span class="leg-val">26.2% 偏高</span></div>
              </div>
              <p class="leg-foot">水位条按 0–50% 画。三只指数当日均为期限倒挂（近月 IV 高于远月）。</p>
            </div>
            <div class="leg-panel leg-b">
              <h4>怎么换算成一天<span>年化 1&sigma; &rarr; 单日 1&sigma; = IV / &radic;252</span></h4>
              <div class="leg-rows">
                <div class="leg-row"><span class="leg-name">沪深300</span><span class="leg-track"><span class="leg-fill" style="width:29.6%"></span></span><span class="leg-val">&asymp; &plusmn;0.93%</span></div>
                <div class="leg-row"><span class="leg-name">上证50</span><span class="leg-track"><span class="leg-fill" style="width:23.4%"></span></span><span class="leg-val">&asymp; &plusmn;0.74%</span></div>
                <div class="leg-row"><span class="leg-name">中证1000</span><span class="leg-track"><span class="leg-fill" style="width:52.4%"></span></span><span class="leg-val">&asymp; &plusmn;1.65%</span></div>
              </div>
              <p class="leg-foot">约 2/3 的交易日落在 &plusmn;1&sigma; 内，95% 落在 &plusmn;2&sigma; 内。偏度：沪深300 +4.3pp、上证50 +6.0pp、中证1000 -1.8pp。</p>
            </div>
          </div>
          <p class="fig-note"><b>读法：</b>IV 是期权对「未来 30 天不确定性」的定价，不是方向预测。偏度为正表示看跌期权相对更贵；期限倒挂表示近期事件需求抬高了近月波动率。没有期权数据时退回上证50 的 20 日历史波动率（HV20），并明确标注来源。</p>
        </figure>

        <p>把 14.8% 换算成单日，大约是 &plusmn;0.93%；26.2% 大约是 &plusmn;1.65%。同一个「波动率」，落在小盘指数上，日常体感要大得多。</p>
        <p>水位条把 &lt;15%、15–25%、25–35%、&ge;35% 四档画出来，再把「&asymp; 日均 &plusmn;X%」放在数字旁边。数值本身没有意义，位置、结构和换算才有。</p>
      </div>
    </section>

    <section class="chapter" id="profile" aria-labelledby="profile-title">
      <div class="rail" aria-hidden="true"><span class="num">伍</span><span class="lab">档案</span></div>
      <div class="prose">
        <h2 id="profile-title">点开一个品种，看见它的档案</h2>
        <p>看到「恒生科技跌 2%」，下一步的问题通常是：它和 A 股到底有多近？</p>

        <figure class="figure" aria-labelledby="fig4-title">
          <div class="fig-head">
            <span class="fig-tag">图 4</span>
            <span class="fig-title" id="fig4-title">一个品种的档案：恒生科技（HSTECH.HK）</span>
          </div>
          <div class="spec-grid">
            <div class="spec-item"><span>名称 / 代码</span><b>恒生科技指数 · HSTECH.HK</b></div>
            <div class="spec-item"><span>交易所 / 币种 / 时段</span><b>HKEX · HKD · 09:30–12:00 / 13:00–16:00</b></div>
            <div class="spec-item"><span>对 A 股映射</span><b>港股/亚洲科技与出口链的隔夜参考；同处一个交易时段与同一套外资风险偏好。</b></div>
            <div class="spec-item"><span>方向语义</span><b>指数下跌 = 港股科技走弱，不等同于 A 股同幅下跌。</b></div>
            <div class="spec-item"><span>60 日相关性</span><b class="mono">上证 0.66 · 创业板 0.69</b></div>
            <div class="spec-item"><span>对照：纳斯达克 / BTC</span><b class="mono">^IXIC 0.33 / 0.38 · BTC-USD 0.23 / 0.27</b></div>
          </div>
          <div class="tag-grid" style="margin-top:12px" aria-label="其他品种的方向语义">
            <span class="tag-pill"><code>USDCNH=X</code> 上升 = 人民币贬值</span>
            <span class="tag-pill"><code>DX-Y.NYB</code> 上升 = 美元走强</span>
            <span class="tag-pill"><code>^TNX</code> 是收益率，不是价格</span>
            <span class="tag-pill"><code>^VIX</code> 上升 = 风险厌恶</span>
            <span class="tag-pill"><code>CL=F</code> WTI</span>
            <span class="tag-pill"><code>BZ=F</code> 布伦特</span>
          </div>
          <p class="fig-note"><b>数据：</b>相关性为 2026-12-13 实测的 60 个共同交易日日收益 Pearson 系数（对 <code>000001.SH</code> / <code>399006.SZ</code>），少于 21 个样本返回空。其余档案字段来自共享品种元数据；不是实时快照。</p>
        </figure>

        <p>点开 K 线，顶部常驻三行信息，展开后是完整档案：最新收盘、涨跌、最后日线日期；5 日 / 20 日 / 年初至今；52 周高低、距高点回撤、20 日年化波动；60 日相关性；关联品种可以一键切换。</p>
        <p>相关性不是让你「照抄恒生」，而是告诉你：它和 A 股的联动有多紧，和纳斯达克、比特币又差多远。同一个夜晚，不同资产的传导强度不一样。</p>
        <p>盘中那根还没收盘的 K 线会画成空心，并标注「未收盘」。这样你看到的最新价和日线图不会打架——实时链路和日线链路本来就是两条频率。</p>
      </div>
    </section>

    <section class="chapter" id="accidents" aria-labelledby="accidents-title">
      <div class="rail" aria-hidden="true"><span class="num">陆</span><span class="lab">事故</span></div>
      <div class="prose">
        <h2 id="accidents-title">我们修过的口径事故</h2>
        <p>产品做得久了，会发现最贵的错误都很安静。</p>

        <figure class="figure" aria-labelledby="fig5-title">
          <div class="fig-head">
            <span class="fig-tag">图 5</span>
            <span class="fig-title" id="fig5-title">四次口径事故，四条守卫</span>
          </div>
          <ol class="evidence evidence-dates">
            <li>
              <span class="ev-no">10-23</span>
              <div class="ev-body"><b>盘前报告把上一交易日写成「今日」</b><p>上证指数是上一交易日收盘，WTI 和布伦特还被混用。修法：把 A 股参照移出指数组、单独标注盘前/盘中状态，原油分清 WTI 与 Brent，提示词加时间口径约束。</p></div>
              <span class="ev-th">时间口径<br>品种标签</span>
            </li>
            <li>
              <span class="ev-no">11-10</span>
              <div class="ev-body"><b>NaN 打爆严格 JSON，整页只剩标题</b><p>Yahoo 返回 <code>previousClose=NaN</code>，Mongo 存得下，严格 JSON 序列化直接 500。修法：源头 <code>isfinite</code>、产出层写 null、API 全局 <code>serialize_doc</code> 兜底。</p></div>
              <span class="ev-th">非有限值<br>四层修复</span>
            </li>
            <li>
              <span class="ev-no">11-25</span>
              <div class="ev-body"><b>台股涨跌符号翻转</b><p>Yahoo spark 对已收盘的亚洲指数给的是上上场收盘：台湾加权真实 -4.80%，被算成 +3.76%。修法：改用 Yahoo 自报的 <code>regularMarketChangePercent</code>，反推自洽的昨收。</p></div>
              <span class="ev-th">prev_close<br>口径校正</span>
            </li>
            <li>
              <span class="ev-no">12-13</span>
              <div class="ev-body"><b>周六报告仍写「A 股交易中」</b><p>两份代码只看时钟、不看交易日历。修法：收敛到单一 <code>resolve_a_share_session</code>，查 <code>trade_calendar</code>，休市日直接写明上一、下一交易日。</p></div>
              <span class="ev-th">单一事实源<br>交易日历</span>
            </li>
          </ol>
          <p class="fig-note"><b>这些不是文末注释，而是产品的组成部分。</b> 每次事故都留下了回归测试或兜底：非有限值检查、严格 JSON 序列化闸门、交易日历会话判定、昨收来源校验。</p>
        </figure>

        <p>我们不想把这些写成「我们很严谨」的证明。恰恰相反：只要数据来自外部，口径就一定会漂移。能做的是让漂移可见、让错误有边界、让下一次不再以同样的方式发生。</p>
      </div>
    </section>

    <section class="chapter" id="boundary" aria-labelledby="boundary-title">
      <div class="rail" aria-hidden="true"><span class="num">柒</span><span class="lab">边界</span></div>
      <div class="prose">
        <h2 id="boundary-title">它怎么用，以及它不做什么</h2>
        <p>「全球市场简报」在每个交易日 08:30 生成，也可以在盘中手动触发；打开总览页，一分钟内能看完的时间口径、量化分、波动率水位和板块风险。</p>
        <p>它适合这样的人：开盘前想知道外部环境、做指数或 ETF 配置、关注科技成长与出口链，或者不想再被「美股跌了，所以 A 股一定跌」这种单因果叙事带走。</p>
        <p>它不适合这样的人：想要一个明天的涨跌方向、想照着分数下单、或者不能接受报价延迟和数据缺失。</p>
        <p>它的边界很清楚：</p>
        <p>行情不是 tick 级实时，典型链路约 5 分钟，期货约有 10 分钟延迟；<code>date</code> 是同步日期，不是成交日期；宏观恐慌指数是日频美股口径，只作环境背景；四个分数不是涨跌概率；AI 摘要基于输入数据生成，可能遗漏或误读；所有内容仅作研究与工具说明，不构成投资建议。</p>
        <p>它不预测明天。它只把开盘前的世界，讲清楚一点。</p>
        <p>「全球市场简报」是默认开放模块，注册并登录悟空量化后，在总览页直接打开，无需单独申请开通。</p>
      </div>
    </section>
  </div>
</main>

<section class="quote-band" aria-label="引述">
  <p>外盘不是答案。<br><span>它只是今天的第一条背景。</span></p>
</section>

<section class="appendix" aria-labelledby="appendix-title">
  <div class="wrap narrow">
    <h2 id="appendix-title">数据与口径</h2>
    <dl>
      <dt>数据源</dt><dd>Yahoo Finance（实时报价 spark、日线 chart）、Tushare（港股科技指数日线等）、CBOE / Yahoo 日线（VIX / OVX / GVZ / US10Y）、<code>quant_data.global_market_quotes</code> / <code>global_market_daily</code> / <code>macro_fear_index_daily</code>。</dd>
      <dt>品种范围</dt><dd>采集 77 个品种；看板 57 个、12 组；分析层 57 个、13 类上下文；共享元数据 79 个品种档案（名称、交易所、币种、时段、介绍、A 股映射、方向语义、关联品种、数据源）。</dd>
      <dt>时间口径</dt><dd>北京时间；A 股状态由 <code>quant_data.trade_calendar</code>（SSE）与时钟共同判定：盘前 / 交易中 / 午间休市 / 已收盘 / 休市（周末或节假日）。<code>date</code> 为同步入库日期，不是最后成交日期。</dd>
      <dt>延迟</dt><dd>实时报价采集周期约 300 秒，前端轮询 60 秒；指数本身约 1–6 秒，期货约有 600 秒延迟。日线每日同步，周末也执行；盘中当日 K 线由 <code>forming</code> 合成，收盘后清空。</dd>
      <dt>分数</dt><dd>国际冲击分 / 国内对冲分 / 净影响分 / 情绪分 / A 股开盘信号来自 AI 分析输出；宏观恐慌指数由 VIX 40%、OVX 20%、GVZ 20%、US10Y 20% 的 252 日分位独立合成，缺项重归一，VIX 必需。</dd>
      <dt>波动率</dt><dd>中金所期权 30 日年化隐含波动率（沪深300 / 上证50 / 中证1000）；无期权数据时退回上证50 20 日历史波动率（HV20）并标注来源。单日 1&sigma; &asymp; IV / &radic;252。</dd>
      <dt>边界</dt><dd>本文仅作研究与工具说明，不构成投资建议；历史不代表未来；分数与水位不是涨跌概率或买卖信号。</dd>
    </dl>
  </div>
</section>
