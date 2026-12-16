---
title: 今天的大盘，AI 真的读懂了吗？
title_em: 读懂
slug: market-analysis
kind: why
module: market-analysis
series: market-analysis
themes:
  - AI大盘分析
  - A股复盘
  - 方法论
question: AI 大盘分析到底是在复述涨跌，还是在做判断？
thesis: 先把口径对齐、把时点放在收盘后，再让模型归纳；不是让模型猜。
why: 收评不缺观点，缺的是同一套数字、同一个时点和可核对的输入；我们想把盘后复盘做成可核对的结构化分析。
summary: 两个时点、十类输入、十二个分析维度。它不预测明天，它把今天讲清楚。
published_at: 2026-12-16
updated_at: 2026-12-16
data_as_of: 2026-12-16
boundary: 本文仅介绍工具与方法，不构成投资建议；模型归纳基于输入数据，有出错与缺失可能；AI 分析不是收益预测。
cover: /articles/assets/market-analysis-cover.png
status: active
format: html
hero_art: market-analysis
reading_time: 12
toc:
  - { id: gap, label: 口径 }
  - { id: inputs, label: 输入 }
  - { id: output, label: 输出 }
  - { id: clock, label: 时点 }
  - { id: accidents, label: 事故 }
  - { id: value, label: 使用 }
  - { id: boundary, label: 边界 }
related:
  - global-market-brief
---

<style>.article .figure::after { content: "AI"; }</style>

<main class="article">
  <div class="wrap">
    <div class="intro">
      <p class="lead">15:00 收盘。不到十分钟，全网已经有很多篇「今日复盘」。</p>
      <p>但如果你把几篇放在一起，会发现它们经常连基本数字都对不上：同一天，有人说涨停 96 家，有人说 123 家；有人说成交额放量 4715 亿，实际却是缩量 448 亿；有人说「今日北向净流入」，可北向净买入数据已经停更两年多了。</p>
      <p>收评不缺观点。缺的是：它看的是哪天的数据？它的数字和谁对齐？它说的是盘中快照，还是收盘终值？</p>
      <p>「AI 大盘分析」想做的，不是再生成一篇更像人写的文章，而是先把口径对齐、把时点放在收盘后，再让模型做归纳。不是让模型猜。</p>
    </div>
  </div>

  <div class="wrap article-wrap">
    <section class="chapter" id="gap" aria-labelledby="gap-title">
      <div class="rail" aria-hidden="true"><span class="num">壹</span><span class="lab">口径</span></div>
      <div class="prose">
        <h2 id="gap-title">收评最容易错的，不是观点，是口径</h2>
        <p>2026 年 9 月 21 日，我们的分析写着一句话：「全市场成交额大幅放量至 20315 亿，较前一日增加 4715 亿。」</p>
        <p>当天拿 <code>volume_price</code> 按全市场 5568 只股票重新求和，真相是：前一日 20930 亿，当天 20482 亿，实际缩量 448 亿。方向完全反了。</p>
        <p>根因不在模型。今日总额用腾讯行情的全市场口径，昨日基线却用了深证成指——500 只成分股，只有全深市一半。两个口径拼在一起，拼出了一个 +4715 亿的幻象。模型只是忠实复述了喂错的数字。</p>
        <p>同一天还查出两个安静的问题：行业排名用 <code>ts_code</code> 去 join <code>volume_price</code>，但那张表里只有 <code>symbol</code>，于是「行业表现 Top5」一直静默为空；涨停家数在两个产品里各算各的，一个 77，一个 72，谁也没报错。</p>
        <p>这就是为什么我们先把「AI 大盘分析」定义成一件更朴素的事：同一个市场，同一套数字，同一个时点，先不出错，再谈观点。</p>
      </div>
    </section>

    <section class="chapter" id="inputs" aria-labelledby="inputs-title">
      <div class="rail" aria-hidden="true"><span class="num">贰</span><span class="lab">输入</span></div>
      <div class="prose">
        <h2 id="inputs-title">一份分析背后，是十类输入</h2>
        <p>把 K 线图和几条新闻丢给模型，也能生成一段像样的收评。但那只是「像样」。我们让每一份分析都从同一套数据里取数。</p>

        <figure class="figure" aria-labelledby="fig1-title">
          <div class="fig-head">
            <span class="fig-tag">图 1</span>
            <span class="fig-title" id="fig1-title">十类输入，一份复盘</span>
          </div>
          <div class="signal-card">
            <div class="signal-top">
              <span class="label">输入清单</span>
              <div class="levels" aria-label="输入类型">
                <span class="level">行情</span><span class="level-sep">&rarr;</span>
                <span class="level">结构</span><span class="level-sep">&rarr;</span>
                <span class="level">资金</span><span class="level-sep">&rarr;</span>
                <span class="level is-high">事件与背景</span>
              </div>
            </div>
            <ol class="evidence">
              <li><span class="ev-no">01</span><div class="ev-body"><b>指数与成交额</b><p>主要指数涨跌、全市场成交额与前一交易日基线。盘后若腾讯行情缺失，回退 <code>volume_price</code> 按沪深全市场求和，并标注来源。</p></div><span class="ev-th">腾讯行情<br>volume_price</span></li>
              <li><span class="ev-no">02</span><div class="ev-body"><b>连板天梯</b><p>涨停 / 炸板按 <code>daily_limit_up</code> 状态计数；晋级率、最高连板、情绪分与天梯叙事同源，避免两个产品各算各的。</p></div><span class="ev-th">daily_limit_up<br>limit_up_ladder</span></li>
              <li><span class="ev-no">03</span><div class="ev-body"><b>行业涨跌 Top5</b><p>领涨 / 领跌行业，按 <code>volume_price</code> 与 <code>stock_info</code> 的 <code>symbol</code> 关联；只统计当日有数据的全市场个股。</p></div><span class="ev-th">volume_price<br>stock_info</span></li>
              <li><span class="ev-no">04</span><div class="ev-body"><b>行业多维异动</b><p>环比突破（活跃度远超近一周）、衰退（大幅低于近一周）、恐慌三种信号，用来识别新主线爆发或补跌风险。</p></div><span class="ev-th">industry signals</span></li>
              <li><span class="ev-no">05</span><div class="ev-body"><b>资金面</b><p>北向成交额（不是净流入）、融资融券（沪深北三所合计）、同花顺概念 / 行业资金流 Top5（仅盘后可得）。</p></div><span class="ev-th">Tushare<br>同花顺 iFinD</span></li>
              <li><span class="ev-no">06</span><div class="ev-body"><b>个股异常波动</b><p>交易所披露的异常波动、严重异常波动与重点提示证券；当日没有数据就明确写没有。</p></div><span class="ev-th">交易所公告</span></li>
              <li><span class="ev-no">07</span><div class="ev-body"><b>未来 7 天关键事件</b><p><code>importance &ge; 3</code> 的事件日历。模型只拿编号 E1/E2… 写观察点，具体日期由服务端从库里渲染。</p></div><span class="ev-th">market_events<br>服务端渲染日期</span></li>
              <li><span class="ev-no">08</span><div class="ev-body"><b>宏观背景</b><p>当日 08:30 的全球市场简报摘要、国际新闻 RSS、国内政策新闻；外部冲击与政策对冲分开呈现。</p></div><span class="ev-th">global_analysis<br>RSS</span></li>
              <li><span class="ev-no">09</span><div class="ev-body"><b>A 股 IV 快照</b><p>15:10 独立任务产出的三大指数 30 日年化隐含波动率、偏度、期限结构；绕过 LLM 直接附在结果上，也进入提示词。</p></div><span class="ev-th">IV analysis<br>独立计算</span></li>
              <li><span class="ev-no">10</span><div class="ev-body"><b>昨日同时段快照</b><p>把成交额、连板、资金面等数值化字段存成 snapshot v2，和上一交易日同一时段做 delta 对比。</p></div><span class="ev-th">snapshot v2</span></li>
            </ol>
          </div>
          <p class="fig-note"><b>说明：</b>盘中（11:30）与盘后（16:30）拿到的数据不同：同花顺板块资金流等盘后数据只在收盘复盘里出现；北向与两融数据记录各自的交易日，不用前一交易日数字冒充今日。</p>
        </figure>

        <p>这里有两个容易踩的口径坑，我们专门写进了提示词。</p>
        <p>第一是北向。2024 年 8 月 19 日之后，港交所停止披露北向净买入，Tushare 的 <code>north_money</code> 已经是成交额口径。继续叫「北向净流入」，就是把活跃度读成了方向。我们把它改名为「北向成交额」，并且记录数据日期。</p>
        <p>第二是两融。市场统计页曾经按沪深两市合计，分析器按沪深北三所合计，同一天能差出 74 亿。统一成沪深北三所合计后，页面、快照、分析才是同一套数字。</p>
      </div>
    </section>

    <section class="chapter" id="output" aria-labelledby="output-title">
      <div class="rail" aria-hidden="true"><span class="num">叁</span><span class="lab">输出</span></div>
      <div class="prose">
        <h2 id="output-title">输出不是一个结论，是一份结构</h2>
        <p>如果只让模型写一段总结，它会很自然地把不同维度的信息揉成一句顺口的话。我们要求它输出结构化的 JSON，每个字段只回答一件事。</p>

        <figure class="figure" aria-labelledby="fig2-title">
          <div class="fig-head">
            <span class="fig-tag">图 2</span>
            <span class="fig-title" id="fig2-title">一份分析里，哪些是模型写的，哪些是程序算的</span>
          </div>
          <div class="tag-grid" aria-label="模型输出字段">
            <span class="tag-pill is-key">市场概览<code>summary</code></span>
            <span class="tag-pill">宏观驱动<code>macroDrivers</code></span>
            <span class="tag-pill">量能分析<code>volumeAnalysis</code></span>
            <span class="tag-pill">板块表现<code>sectorPerformance</code></span>
            <span class="tag-pill">北向成交额<code>northboundFlow</code></span>
            <span class="tag-pill">融资融券<code>marginFlow</code></span>
            <span class="tag-pill">资金面小结<code>capitalFlowInsight</code></span>
            <span class="tag-pill">板块资金流<code>sectorFundFlow</code></span>
            <span class="tag-pill">关键要点<code>keyPoints</code></span>
            <span class="tag-pill">市场展望<code>outlook</code></span>
            <span class="tag-pill">风险等级<code>riskLevel</code></span>
            <span class="tag-pill">风险提示<code>riskNote</code></span>
            <span class="tag-pill is-key">仓位档位<code>positionLevel</code></span>
            <span class="tag-pill is-key">操作节奏<code>operationBias</code></span>
            <span class="tag-pill">事件观察<code>event_watch</code></span>
            <span class="tag-pill">连板天梯<code>ladderInsight</code></span>
            <span class="tag-pill">主线板块<code>mainlineAnalysis</code></span>
            <span class="tag-pill">异常波动<code>abnormalStockInsight</code></span>
            <span class="tag-pill">首页摘要<code>home_summary</code></span>
            <span class="tag-pill is-server">IV 快照<code>iv_snapshot</code></span>
            <span class="tag-pill is-server">事件日期<code>event_watch</code></span>
            <span class="tag-pill is-server">未来交易日<code>next_trading_days</code></span>
            <span class="tag-pill is-server">数值快照<code>snapshot v2</code></span>
            <span class="tag-pill is-server">行业异动信号<code>industry_signals</code></span>
          </div>
          <div class="split-2" style="margin-top:16px">
            <div class="panel-box">
              <h4>模型负责<span>归纳、解释、串联</span></h4>
              <ul>
                <li>把多维度数据写成可读的叙述</li>
                <li>给出 <code>轻仓 / 中性 / 重仓</code> 三档仓位与操作节奏，且必须与风险等级、量能自洽</li>
                <li>不点具体个股，不编造未提供的价格或数字</li>
              </ul>
            </div>
            <div class="panel-box">
              <h4>程序负责<span>数字、日期、一致性</span></h4>
              <ul>
                <li>事件日期由编号查表渲染，模型自己写的公历不会出现在输出里</li>
                <li>IV 数值绕过模型直接附在结果上，避免「照着说错」</li>
                <li>模型字段不听话时：事件回退按重要性 TopN，整块包 try，不让当天分析消失</li>
              </ul>
            </div>
          </div>
          <p class="fig-note"><b>字段来自 <code>market_analysis_prompt</code> 与实际落库结果。</b> 标红为最常被用户直接使用的判断字段；虚线为程序附加字段。</p>
        </figure>

        <p>几个细节能说明这套结构怎么工作。</p>
        <p>事件观察点里，模型只写「E3 + 对 A 股的影响」，日期由 Python 按北京时间从 <code>market_events</code> 里取。它永远不需要知道「12 月 18 日」是哪一天，也就不会写错时区、写错日期。</p>
        <p>仓位不是自由文本。提示词要求 <code>positionLevel</code> 只能是轻仓 / 中性 / 重仓，并且高风险或明显缩量时不能给重仓；<code>operationBias</code> 只给节奏，不点个股。观点可以保守，但必须和输入自洽。</p>
        <p>所有正文禁止出现公历日期，短期展望统一用「后续 1–3 个交易日」这类相对表述；具体的后续交易日由程序写入 <code>next_trading_days</code>。这样一篇文章不会因为模型写错一天日期而误导读者。</p>
      </div>
    </section>

    <section class="chapter" id="clock" aria-labelledby="clock-title">
      <div class="rail" aria-hidden="true"><span class="num">肆</span><span class="lab">时点</span></div>
      <div class="prose">
        <h2 id="clock-title">一天里的四个时点</h2>
        <p>同一个市场，上午和收盘是两个不同的截面。我们把它们分开生成、分开存档。</p>

        <figure class="figure" aria-labelledby="fig3-title">
          <div class="fig-head">
            <span class="fig-tag">图 3</span>
            <span class="fig-title" id="fig3-title">AI 大盘分析在一天里的位置</span>
          </div>
          <div class="signal-card">
            <div class="replay replay-4" aria-label="四个时点">
              <span class="replay-cap">交易日</span>
              <span>08:30<br>全球市场简报</span>
              <span>11:30<br>午盘大盘分析</span>
              <span>15:10<br>A股波动率分析</span>
              <span>16:30<br>收盘复盘 + 推送</span>
            </div>
            <ol class="evidence" style="margin-top:14px">
              <li><span class="ev-no">08:30</span><div class="ev-body"><b>先看外面</b><p>盘前全球市场简报生成，产出净影响分、国际冲击 / 国内对冲分、波动率水位。它会在 11:30 与 16:30 的分析里作为「宏观背景」再次出现。</p></div><span class="ev-th">global_analysis</span></li>
              <li><span class="ev-no">11:30</span><div class="ev-body"><b>盘中跟踪</b><p>午盘快照，拿到的是上午的数据。北向与两融按各自最新交易日记录；10:00 档保留在配置里，但默认关闭以节省 token。</p></div><span class="ev-th">intraday</span></li>
              <li><span class="ev-no">15:10</span><div class="ev-body"><b>独立的波动率</b><p>期权隐含波动率任务单独跑，不经过大盘分析模型：三指数 30 日 IV、偏度、期限结构。它同时喂给 16:30 的提示词和前端卡片。</p></div><span class="ev-th">iv_analysis</span></li>
              <li><span class="ev-no">16:30</span><div class="ev-body"><b>收盘定稿</b><p>收盘复盘才有的同花顺概念 / 行业资金流；数据完整度最高，生成后推送钉钉。页面默认展示这一天最晚的时段，也可切回 11:30 看盘中截面。</p></div><span class="ev-th">post_market</span></li>
            </ol>
          </div>
          <p class="fig-note"><b>说明：</b>11:30 与 16:30 分别落库；同一天两个时段不会互相覆盖。前端可切换历史日期与时段，并与上一交易日同时段做数值对比（成交额、涨停、资金面等）。</p>
        </figure>

        <p>为什么一定要把时点分开？因为盘中数字会被后来者覆盖，而人很容易把它当成「今天最终是什么样」。</p>
        <p>同一天的两个产品曾经就这样打过架：一个在 13:31 用盘中数据生成了涨停叙事，另一个等 15:04 收盘数据定稿后生成了市场总结。一个写 72 家，一个写 77 家，谁都没算错，只是站在不同的时间点。</p>
        <p>现在，叙事类任务挪到收盘后并强制覆盖当天第一次的草稿；大盘分析的 11:30 与 16:30 各自保留，比较时只和「上一交易日同一时段」比。</p>
      </div>
    </section>

    <section class="chapter" id="accidents" aria-labelledby="accidents-title">
      <div class="rail" aria-hidden="true"><span class="num">伍</span><span class="lab">事故</span></div>
      <div class="prose">
        <h2 id="accidents-title">我们修过的四个错误</h2>
        <p>一个 AI 产品最容易让人失望的地方，不是它不会说，而是它说了听起来很对、但数字错了的话。下面四个错误都来自线上，不是假设。</p>

        <figure class="figure" aria-labelledby="fig4-title">
          <div class="fig-head">
            <span class="fig-tag">图 4</span>
            <span class="fig-title" id="fig4-title">四个错误，四次修正</span>
          </div>
          <ol class="evidence">
            <li><span class="ev-no">01</span><div class="ev-body"><b>成交额方向反了</b><p>今日用全市场口径，昨日用深成指 500 只成分股口径，拼出 +4715 亿放量幻象（真实为 -448 亿）。修法：昨日基线改 <code>volume_price</code> 全市场按日求和，与今日同口径。</p></div><span class="ev-th">volume_price<br>全市场求和</span></li>
            <li><span class="ev-no">02</span><div class="ev-body"><b>行业排名静默为空</b><p>聚合用 <code>ts_code</code> 关联，但 <code>volume_price</code> 只有 <code>symbol</code>，join 全空且不报错。修法：改用 <code>symbol</code> 关联，并加回归测试。</p></div><span class="ev-th">symbol 关联<br>回归测试</span></li>
            <li><span class="ev-no">03</span><div class="ev-body"><b>盘中快照当天定稿</b><p>任务去重让当天第一次触发即落库，收盘更晚的数据覆盖不进去。修法：叙事任务挪到收盘后 15:10 并带 <code>--force</code>；大盘分析分时段落库。</p></div><span class="ev-th">收盘后生成<br>--force</span></li>
            <li><span class="ev-no">04</span><div class="ev-body"><b>事件日期早 8 小时 / 差一天</b><p>Mongo 返回 naive UTC，容器本地时区是 Asia/Shanghai，被当成本地时间；20 条里 9 条日期错。修法：读取时显式 <code>replace(tzinfo=utc)</code> 再转上海；测试强制切换 <code>TZ</code> 防回归。</p></div><span class="ev-th">显式 UTC<br>跨时区测试</span></li>
          </ol>
          <p class="fig-note"><b>另有两处口径改名：</b>「北向净流入」改为「北向成交额」（2024-08-19 起港交所停披露净买入）；两融统一为沪深北三所合计。每一次修复都留下了测试或兜底；模型仍可能出错，但数字和日期尽量由程序兜住。</p>
        </figure>

        <p>还有一个反复出现的外部依赖问题：16:30 出网抖动时，腾讯行情或 Tushare 超时，快照里的成交额和资金面会变成空。我们加了短重试，并在盘后回退到 <code>volume_price</code> 全市场汇总；两融与交易日历也有数据库兜底。外部服务不可能永远稳定，能做的是让缺失可见、让降级有记录。</p>
      </div>
    </section>

    <section class="chapter" id="value" aria-labelledby="value-title">
      <div class="rail" aria-hidden="true"><span class="num">陆</span><span class="lab">使用</span></div>
      <div class="prose">
        <h2 id="value-title">它不是替你下单，是替你读完今天</h2>
        <p>一份典型的大盘分析，打开后先看四行：</p>
        <p><strong>市场概览</strong>告诉你今天是什么结构；<strong>关键要点</strong>是 3 条左右最重要的信息；<strong>风险等级与仓位档位</strong>把判断落成轻仓 / 中性 / 重仓三档；<strong>操作节奏</strong>只给节奏，不点个股。</p>
        <p>往下是维度：宏观驱动、量能、板块表现、北向成交额、融资融券、板块资金流、连板天梯、主线板块、个股异常波动、事件观察点。再下面是和上一交易日同时段的对比，以及独立的 IV 快照。</p>
        <p>它适合这样的人：收盘后想用 1–2 分钟建立今天市场的结构感；做指数、ETF 或板块轮动；想看一份口径自洽、每天可回看的历史复盘；不想只读一句「今日缩量震荡，注意风险」。</p>
        <p>它不适合这样的人：想让 AI 直接告诉你明天买什么；不愿意核对输入；或者把模型的概括当成事实本身。</p>
        <p>「AI 大盘分析」是默认开放模块，注册并登录悟空量化后，在总览页直接打开，无需单独申请开通。</p>
      </div>
    </section>

    <section class="chapter" id="boundary" aria-labelledby="boundary-title">
      <div class="rail" aria-hidden="true"><span class="num">柒</span><span class="lab">边界</span></div>
      <div class="prose">
        <h2 id="boundary-title">我们的边界</h2>
        <p>AI 负责归纳，不负责预言。</p>
        <p>模型可能误读输入、遗漏信息、给出过于平滑的结论；数据可能延迟或缺失，快照会标注来源与交易日；非交易日不会用「今日开盘」措辞，而是基于最近交易日复盘；所有仓位与操作字段都是规则约束下的文本判断，不是收益预测。</p>
        <p>不荐股，不承诺收益，不替你做决定。</p>
        <p>它不预测明天。它只负责把今天，讲清楚一点。</p>
      </div>
    </section>
  </div>
</main>

<section class="quote-band" aria-label="引述">
  <p>AI 不负责猜明天。<br><span>它负责把今天讲清楚。</span></p>
</section>

<section class="appendix" aria-labelledby="appendix-title">
  <div class="wrap narrow">
    <h2 id="appendix-title">数据与口径</h2>
    <dl>
      <dt>时点</dt><dd>交易日 11:30 午盘（intraday）与 16:30 收盘（post_market）；10:00 档可配置但默认关闭。另有两个配套任务：08:30 全球市场简报、15:10 A股波动率分析（IV）。</dd>
      <dt>输入</dt><dd>指数与成交额（腾讯行情，盘后缺失回退 <code>volume_price</code> 全市场汇总）、连板天梯（<code>daily_limit_up</code> / <code>limit_up_ladder</code>）、行业排名与多维异动（<code>volume_price</code> 关联 <code>stock_info</code>）、资金面（<code>moneyflow_hsgt</code> 成交额、<code>margin</code> 沪深北合计、同花顺概念 / 行业资金流，仅盘后）、个股异常波动、未来 7 天 <code>market_events</code>、当日 <code>global_analysis</code> 与新闻 RSS、期权 IV 快照、上一交易日同时段快照。</dd>
      <dt>输出</dt><dd>结构化 JSON：summary、macroDrivers、volumeAnalysis、sectorPerformance、northboundFlow、marginFlow、capitalFlowInsight、sectorFundFlow、keyPoints、outlook、riskLevel、riskNote、positionLevel（轻仓 / 中性 / 重仓）、operationBias、event_watch、ladderInsight、mainlineAnalysis、abnormalStockInsight、home_summary；程序附加 iv_snapshot、next_trading_days、event_watch 日期、snapshot v2。</dd>
      <dt>口径提醒</dt><dd>北向为成交额（2024-08-19 起港交所停止披露净买入），不是净流入；两融为沪深北三所合计；事件日期由服务端从 <code>market_events</code> 渲染；正文不写公历日期；非交易日按最近交易日复盘。</dd>
      <dt>边界</dt><dd>本文仅作研究与工具说明，不构成投资建议；模型基于输入数据归纳，可能出错或遗漏；AI 分析不是收益预测或买卖信号。</dd>
    </dl>
  </div>
</section>
