import Database from "better-sqlite3";
import path from "path";

const db = new Database(path.join(process.cwd(), "coach.db"));
db.pragma("journal_mode = WAL");

const questions = [
  // ===== 前端开发 =====
  { company: "", role: "前端工程师", category: "JavaScript", difficulty: "medium", question_text: "解释 JavaScript 中的闭包（Closure）是什么？请举例说明其应用场景。", answer_text: "闭包是指函数能够记住并访问其词法作用域中的变量，即使该函数在其词法作用域之外执行。经典应用包括数据封装、函数工厂、防抖/节流函数等。", explanation: "闭包是 JS 面试高频考点，考察对作用域链和内存管理的理解。", tags: '["闭包","作用域","JavaScript基础"]' },
  { company: "", role: "前端工程师", category: "JavaScript", difficulty: "hard", question_text: "请解释 JavaScript 事件循环（Event Loop）的完整流程，包括宏任务和微任务的区别。", answer_text: "事件循环流程：执行同步代码 → 调用栈清空 → 执行所有微任务（Promise.then、MutationObserver）→ 取一个宏任务执行 → 重复。微任务优先级高于宏任务，每个宏任务执行后都会清空微任务队列。", explanation: "事件循环是理解异步编程的核心，大厂必考。", tags: '["事件循环","异步","宏任务","微任务"]' },
  { company: "", role: "前端工程师", category: "React", difficulty: "medium", question_text: "React 中 useEffect 的依赖数组为空、不传、和传值分别有什么区别？", answer_text: "空数组[]：仅在挂载时执行一次；不传：每次渲染都执行；传值[dep]：在 dep 变化时执行。注意闭包陷阱问题，useEffect 内部捕获的值可能是旧的。", explanation: "考察对 React 生命周期和 hooks 机制的理解深度。", tags: '["React","useEffect","Hooks"]' },
  { company: "", role: "前端工程师", category: "React", difficulty: "hard", question_text: "如何避免 React 不必要的重渲染？请列举至少4种优化方案。", answer_text: "1. React.memo 包裹纯展示组件 2. useMemo/useCallback 缓存计算和函数 3. 合理拆分组件，缩小重渲染范围 4. 使用状态管理避免 prop drilling 5. 虚拟列表（react-window）处理长列表 6. 状态下沉到最近使用处。", explanation: "性能优化是高级前端工程师的核心能力。", tags: '["React","性能优化","重渲染"]' },
  { company: "", role: "前端工程师", category: "TypeScript", difficulty: "medium", question_text: "TypeScript 中 interface 和 type 的主要区别是什么？什么时候该用哪个？", answer_text: "interface 可以被 extends/implements、可声明合并；type 支持联合类型、交叉类型、映射类型等高级类型运算。对象形状用 interface，需要联合/交叉等类型运算用 type。", explanation: "TS 类型系统是现代前端工程师必备技能。", tags: '["TypeScript","类型系统"]' },
  { company: "", role: "前端工程师", category: "CSS", difficulty: "medium", question_text: "请解释 CSS 盒模型，标准盒模型和怪异盒模型的区别是什么？", answer_text: "标准盒模型 width/height 只含内容区，总宽度 = content + padding + border + margin；怪异盒模型 width/height 含 padding + border。box-sizing: border-box 切换到怪异模型，现代开发推荐使用 border-box。", explanation: "CSS 基础必考题。", tags: '["CSS","盒模型"]' },
  { company: "", role: "前端工程师", category: "网络", difficulty: "medium", question_text: "HTTP/1.0、HTTP/1.1、HTTP/2 和 HTTP/3 有什么主要区别？", answer_text: "1.0 每次请求新建连接；1.1 引入持久连接和管道化；2 引入多路复用、头部压缩、服务器推送，基于 TCP；3 基于 QUIC（UDP），解决队头阻塞，支持 0-RTT 连接。", explanation: "网络协议是前端进阶必考。", tags: '["HTTP","网络协议"]' },
  { company: "", role: "前端工程师", category: "工程化", difficulty: "medium", question_text: "Webpack 和 Vite 的核心区别是什么？为什么 Vite 更快？", answer_text: "Webpack 基于 bundle，开发时需要打包整个依赖图；Vite 基于 ESM，开发时利用浏览器原生 ESM 按需加载，只在生产环境用 Rollup 打包。Vite 快的原因：无需等待打包、按需编译、利用缓存。", explanation: "前端工程化演进是面试热点。", tags: '["Webpack","Vite","构建工具"]' },

  // ===== 后端开发 =====
  { company: "", role: "后端工程师", category: "Java", difficulty: "medium", question_text: "Java 中 HashMap 的底层实现原理？JDK 1.8 做了哪些优化？", answer_text: "基于数组+链表+红黑树。JDK 1.8 优化：链表长度>8 且数组长度≥64 时转红黑树（O(n)→O(logn)）；扩容时采用高低位链表避免 rehash；引入红黑树提升查找效率。", explanation: "Java 集合框架是后端面试核心考点。", tags: '["Java","HashMap","数据结构"]' },
  { company: "", role: "后端工程师", category: "Java", difficulty: "hard", question_text: "请详细解释 JVM 内存模型、垃圾回收机制和常见的垃圾回收器。", answer_text: "JVM 内存：堆（对象）、方法区（类信息）、虚拟机栈（方法调用）、本地方法栈、程序计数器。GC 算法：标记-清除、复制、标记-整理、分代收集。回收器：Serial、Parallel、CMS、G1、ZGC。G1 将堆划分为 Region，支持可预测停顿。", explanation: "JVM 调优是高级 Java 工程师的必备能力。", tags: '["JVM","GC","内存模型"]' },
  { company: "", role: "后端工程师", category: "数据库", difficulty: "medium", question_text: "MySQL 索引的 B+ 树结构有什么优势？为什么不用 B 树或哈希表？", answer_text: "B+ 树优势：1. 非叶子节点只存索引，单节点容纳更多 key，树更矮，IO 更少 2. 叶子节点形成有序链表，支持范围查询 3. 所有数据在叶子节点，查询效率稳定。B 树每个节点都存数据，树更高；哈希不支持范围查询。", explanation: "数据库索引是后端面试必考。", tags: '["MySQL","B+树","索引"]' },
  { company: "", role: "后端工程师", category: "数据库", difficulty: "hard", question_text: "如何解决 MySQL 慢查询？请从索引、SQL 优化、架构层面分别说明。", answer_text: "索引：EXPLAIN 分析、覆盖索引、联合索引最左前缀、避免索引失效（函数/类型转换/or）。SQL：避免 SELECT *、子查询改 JOIN、分页优化。架构：读写分离、分库分表、缓存热点数据、归档历史数据。", explanation: "慢查询优化是生产环境核心问题。", tags: '["MySQL","慢查询","性能优化"]' },
  { company: "", role: "后端工程师", category: "Redis", difficulty: "medium", question_text: "Redis 有哪些数据结构？分别适用于什么场景？", answer_text: "String：缓存、计数器；List：消息队列、时间线；Hash：对象存储（用户信息）；Set：标签、共同好友；Sorted Set：排行榜、延迟队列；Stream：消息队列（持久化）；HyperLogLog：UV 统计；Bitmap：签到、布隆过滤器。", explanation: "Redis 数据结构选型是面试常考。", tags: '["Redis","数据结构","缓存"]' },
  { company: "", role: "后端工程师", category: "Redis", difficulty: "hard", question_text: "Redis 如何实现分布式锁？有什么问题？Redlock 是什么？", answer_text: "基本：SET key value NX EX（原子设置+过期）。问题：过期时间难设、锁续约、Redis 主从切换丢锁。Redlock：向 N 个独立 Redis 实例加锁，多数成功才算获取锁，解决单点故障问题。但存在争议（Martin Kleppmann 的批评）。", explanation: "分布式锁是分布式系统核心问题。", tags: '["Redis","分布式锁","Redlock"]' },
  { company: "", role: "后端工程师", category: "Go", difficulty: "medium", question_text: "Go 语言中 goroutine 和线程有什么区别？为什么 goroutine 更轻量？", answer_text: "线程由 OS 内核调度，初始栈 1-8MB；goroutine 由 Go 运行时调度（GMP 模型），初始栈仅 2KB，可动态增长。goroutine 是用户态协程，切换成本极低，单机可运行数十万个。", explanation: "Go 并发模型是 Go 面试核心。", tags: '["Go","goroutine","并发"]' },
  { company: "", role: "后端工程师", category: "Go", difficulty: "hard", question_text: "请解释 Go 的 GMP 调度模型，以及 GOMAXPROCS 的作用。", answer_text: "G（goroutine）、M（OS 线程）、P（逻辑处理器）。P 绑定 M，持有本地 goroutine 队列。GOMAXPROCS 设置 P 的数量（默认=CPU核数）。调度：M 从 P 的本地队列取 G 执行；本地队列空时从全局队列或其他 P 偷取 work stealing。", explanation: "GMP 是理解 Go 并发的关键。", tags: '["Go","GMP","调度模型"]' },
  { company: "", role: "后端工程师", category: "架构", difficulty: "hard", question_text: "如何设计一个支持百万用户的短链接服务？", answer_text: "1. 长短映射：Base62 编码自增 ID 或 MurmurHash 2. 存储：MySQL（读写分离）+ Redis 缓存热点 3. 302 重定向 4. 分布式 ID 生成（雪花算法）5. 过期清理 6. 统计分析（异步写入 Kafka）7. 防刷限流。", explanation: "系统设计题考察架构思维。", tags: '["系统设计","短链接","架构"]' },

  // ===== 数据科学 =====
  { company: "", role: "数据科学家", category: "机器学习", difficulty: "medium", question_text: "请解释偏差-方差权衡（Bias-Variance Tradeoff）。如何诊断模型是高偏差还是高方差？", answer_text: "偏差：模型预测值与真实值的系统性偏差（欠拟合）；方差：模型对训练数据变化的敏感度（过拟合）。诊断：训练集表现差→高偏差；训练集好但验证集差→高方差。解决：高偏差加复杂度/特征；高方差加数据/正则化/Dropout。", explanation: "偏差-方差是机器学习核心概念。", tags: '["机器学习","偏差","方差","过拟合"]' },
  { company: "", role: "数据科学家", category: "机器学习", difficulty: "hard", question_text: "梯度下降有哪几种变体？SGD、Mini-batch、Adam 分别有什么优缺点？", answer_text: "批量梯度下降：稳定但慢；SGD：快但震荡大；Mini-batch：折中（常用 batch_size=32/64）。Adam：自适应学习率 + 动量，收敛快但可能泛化差。实际中常用 AdamW（权重衰减）或 SGD+Momentum+学习率调度。", explanation: "优化器选择直接影响模型训练效果。", tags: '["梯度下降","优化器","Adam"]' },
  { company: "", role: "数据科学家", category: "深度学习", difficulty: "medium", question_text: "BatchNorm 的原理和作用是什么？训练和推理时有什么区别？", answer_text: "对每个 mini-batch 内的特征做归一化（均值0方差1），再做可学习的缩放和偏移。作用：加速收敛、允许更高学习率、有正则化效果。训练时用 batch 统计量；推理时用训练时的移动平均统计量。", explanation: "BatchNorm 是深度学习必备组件。", tags: '["BatchNorm","深度学习","归一化"]' },
  { company: "", role: "数据科学家", category: "深度学习", difficulty: "hard", question_text: "Transformer 的自注意力机制是如何工作的？为什么它比 RNN 更适合 NLP 任务？", answer_text: "Q/K/V 矩阵计算注意力分数：Attention(Q,K,V) = softmax(QK^T/√d)V。优势：1. 并行计算（RNN 是序列的）2. 长距离依赖（直接连接）3. 可解释性（注意力权重可视化）。缺点：O(n²) 复杂度，需要位置编码。", explanation: "Transformer 是现代 NLP 的基石。", tags: '["Transformer","注意力机制","NLP"]' },
  { company: "", role: "数据科学家", category: "统计学", difficulty: "medium", question_text: "请解释 p 值的含义，以及常见的假设检验流程。", answer_text: "p 值：在原假设为真的条件下，观察到当前或更极端结果的概率。流程：1. 建立原假设 H0 和备择假设 H1 2. 选择显著性水平 α（通常 0.05）3. 计算检验统计量和 p 值 4. p < α 则拒绝 H0。注意：p 值不是 H0 为真的概率。", explanation: "统计学基础是数据科学的根基。", tags: '["统计学","p值","假设检验"]' },
  { company: "", role: "数据科学家", category: "数据处理", difficulty: "medium", question_text: "处理缺失值有哪些方法？如何选择合适的方法？", answer_text: "1. 删除：删除缺失行/列（缺失少且随机）2. 填充：均值/中位数/众数（数值型）、前向/后向填充（时序）3. 模型预测：KNN、回归、随机森林 4. 多重插补（MICE）5. 标记为特殊值。选择取决于：缺失比例、缺失机制（MCAR/MAR/MNAR）、数据类型。", explanation: "数据清洗是数据科学工作的重要环节。", tags: '["数据清洗","缺失值","数据处理"]' },
  { company: "", role: "数据科学家", category: "SQL", difficulty: "medium", question_text: "请解释 SQL 中 LEFT JOIN、RIGHT JOIN、INNER JOIN 和 FULL OUTER JOIN 的区别。", answer_text: "INNER JOIN：返回两表都匹配的行；LEFT JOIN：返回左表所有行，右表不匹配补 NULL；RIGHT JOIN：反之；FULL OUTER JOIN：返回两表所有行，不匹配补 NULL。实际中 LEFT JOIN 最常用（保留主表所有记录）。", explanation: "SQL JOIN 是数据分析师面试必考。", tags: '["SQL","JOIN","数据查询"]' },

  // ===== 产品经理 =====
  { company: "", role: "产品经理", category: "产品思维", difficulty: "medium", question_text: "如何判断一个产品需求是否值得做？请描述你的评估框架。", answer_text: "1. 用户价值：解决什么痛点？目标用户量多大？2. 商业价值：对营收/增长/品牌的影响 3. 实现成本：开发周期、技术难度、资源投入 4. 竞品分析：市场空白还是红海竞争 5. 优先级：RICE 模型（Reach×Impact×Confidence/Effort）。", explanation: "需求评估是产品经理核心能力。", tags: '["产品思维","需求评估","RICE"]' },
  { company: "", role: "产品经理", category: "数据分析", difficulty: "medium", question_text: "产品上线后 DAU 下降了 20%，你会如何分析原因？", answer_text: "1. 确认数据准确性（排除埋点/统计问题）2. 时间维度：是否节假日、版本更新节点 3. 渠道维度：各渠道用户来源变化 4. 功能维度：哪些功能使用率下降 5. 用户分群：新/老用户分别表现 6. 外部因素：竞品动态、舆论 7. 漏斗分析：哪一步流失增加。", explanation: "数据驱动决策是产品经理基本功。", tags: '["数据分析","DAU","用户增长"]' },
  { company: "", role: "产品经理", category: "竞品分析", difficulty: "medium", question_text: "请对微信和支付宝的「小程序」功能进行竞品分析，各自的核心优势是什么？", answer_text: "微信小程序：社交裂变能力强、用户基数大、使用场景偏生活服务；支付宝小程序：支付场景天然、商业闭环完整、服务属性更强。核心差异：微信重社交+内容生态，支付宝重交易+服务生态。", explanation: "竞品分析是产品经理日常必做。", tags: '["竞品分析","小程序","微信","支付宝"]' },
  { company: "", role: "产品经理", category: "用户研究", difficulty: "medium", question_text: "如何设计一次用户访谈？有哪些常见陷阱？", answer_text: "设计：1. 明确研究目标 2. 招募目标用户（6-8人）3. 设计半结构化访谈提纲 4. 开放式问题为主 5. 录音+笔记。陷阱：引导性提问、问用户「你会怎么做」而非「你做了什么」、过多假设性问题、用户说的≠做的。", explanation: "用户研究是产品设计的基础。", tags: '["用户研究","访谈","用户体验"]' },
  { company: "", role: "产品经理", category: "产品设计", difficulty: "hard", question_text: "如果让你设计一个「企业内部知识库」产品，你会怎么做？", answer_text: "1. 用户调研：知识散落在哪？找知识的痛点？2. 核心功能：文档上传/搜索/分类、权限管理、版本控制、评论协作 3. 差异化：AI 摘要/问答、自动标签、知识图谱 4. 指标：搜索成功率、文档更新频率、活跃贡献者数 5. 冷启动：导入现有文档、设置激励机制。", explanation: "产品设计题考察端到端思维。", tags: '["产品设计","知识库","B端产品"]' },

  // ===== 设计 =====
  { company: "", role: "UI设计师", category: "设计理论", difficulty: "medium", question_text: "请解释设计中的格式塔原则（Gestalt Principles），并举例说明如何在 UI 中应用。", answer_text: "1. 接近性：相关内容靠近分组（卡片布局）2. 相似性：相似元素被认为同类（统一按钮样式）3. 闭合性：用户会脑补完整形状（Tab 下划线暗示完整导航）4. 连续性：视觉沿路径延伸（时间线设计）5. 共同区域：同一区域内的元素视为一组。", explanation: "格式塔原则是 UI 设计的理论基础。", tags: '["格式塔","设计原则","UI设计"]' },
  { company: "", role: "UI设计师", category: "设计系统", difficulty: "medium", question_text: "如何建立和维护一套设计系统？需要包含哪些核心组件？", answer_text: "核心组件：1. 设计令牌（颜色、字体、间距、圆角）2. 基础组件（按钮、输入框、卡片等）3. 复合组件（导航、表单、弹窗）4. 布局模式 5. 图标库 6. 动效规范。维护：版本管理、设计-开发协作流程、定期审计、文档化。", explanation: "设计系统是规模化设计的基础设施。", tags: '["设计系统","组件库","设计规范"]' },
  { company: "", role: "UX设计师", category: "用户体验", difficulty: "medium", question_text: "尼尔森十大可用性原则是什么？请结合实例说明其中3条。", answer_text: "1. 系统状态可见：加载进度条、上传百分比 2. 系统与现实匹配：电商购物车图标 3. 用户控制和自由：撤销操作、返回按钮 4. 一致性和标准：统一的交互模式 5. 错误预防：删除前确认弹窗 6. 识别而非回忆：最近搜索记录。", explanation: "可用性原则是 UX 设计的黄金法则。", tags: '["可用性","尼尔森","UX设计"]' },
  { company: "", role: "交互设计师", category: "交互设计", difficulty: "medium", question_text: "移动端和桌面端的交互设计有哪些关键差异？", answer_text: "1. 输入方式：触控 vs 鼠标（触控目标≥44px）2. 屏幕空间：有限 vs 充裕（移动端隐藏非核心功能）3. 使用场景：碎片化 vs 沉浸式 4. 导航模式：底部Tab vs 侧边栏 5. 手势操作：滑动、长按、双指缩放 6. 断点适配：响应式布局。", explanation: "多端设计是交互设计师必备能力。", tags: '["交互设计","移动端","响应式"]' },

  // ===== 运营 =====
  { company: "", role: "运营经理", category: "用户运营", difficulty: "medium", question_text: "如何搭建用户生命周期管理体系？各阶段的运营策略是什么？", answer_text: "1. 获客期：渠道投放、内容营销、裂变活动 2. 激活期：新手引导、首次体验优化、Aha时刻设计 3. 留存期：个性化推荐、会员体系、签到激励 4. 变现期：付费转化、增值服务、交叉销售 5. 流失期：召回策略、流失预警、挽留优惠。", explanation: "用户生命周期管理是运营核心框架。", tags: '["用户运营","生命周期","留存"]' },
  { company: "", role: "运营经理", category: "活动运营", difficulty: "medium", question_text: "策划一场线上促销活动，需要考虑哪些关键要素？", answer_text: "1. 目标：拉新/促活/转化/品牌 2. 主题：节日/热点/产品特性 3. 机制：满减/秒杀/拼团/抽奖 4. 预算：ROI 测算 5. 渠道：APP/小程序/社交媒体 6. 时间：预热-爆发-返场 7. 风控：羊毛党防范、库存管理 8. 复盘：数据分析、经验沉淀。", explanation: "活动运营是互联网运营的基本功。", tags: '["活动运营","促销","ROI"]' },
  { company: "", role: "内容运营", category: "内容运营", difficulty: "medium", question_text: "如何评估内容的质量和效果？有哪些核心指标？", answer_text: "质量指标：完播率/阅读完成率、互动率（点赞/评论/分享）、专业度评分。效果指标：曝光量、点击率CTR、转化率、粉丝增长、SEO排名。评估方法：A/B测试、用户调研、竞品对标、数据埋点分析。", explanation: "数据驱动内容运营是趋势。", tags: '["内容运营","数据分析","指标体系"]' },

  // ===== 金融 =====
  { company: "", role: "量化分析师", category: "量化金融", difficulty: "hard", question_text: "请解释 Black-Scholes 期权定价模型的基本假设和公式。", answer_text: "假设：1. 价格服从几何布朗运动 2. 无风险利率恒定 3. 无交易成本和税收 4. 可以连续对冲。公式：C = S₀N(d₁) - Ke^(-rT)N(d₂)，其中 d₁ = [ln(S₀/K) + (r + σ²/2)T] / (σ√T)。局限：假设波动率恒定不符合实际。", explanation: "Black-Scholes 是金融工程的基石模型。", tags: '["Black-Scholes","期权定价","金融工程"]' },
  { company: "", role: "风控工程师", category: "风险管理", difficulty: "medium", question_text: "什么是 VaR（Value at Risk）？有哪些计算方法？", answer_text: "VaR：在给定置信水平下，未来特定时期内组合的最大可能损失。计算方法：1. 历史模拟法：用历史收益率分布 2. 参数法：假设正态分布，VaR = μ - z_α × σ 3. 蒙特卡洛模拟：模拟大量情景。局限：不反映尾部风险，需配合 ES/CVaR。", explanation: "VaR 是金融风险管理的核心指标。", tags: '["VaR","风险管理","金融"]' },

  // ===== 数据库 =====
  { company: "", role: "DBA", category: "数据库", difficulty: "hard", question_text: "MySQL 主从复制的原理是什么？有哪些同步模式？", answer_text: "原理：1. Master 将变更写入 Binlog 2. Slave 的 IO 线程读取 Binlog 写入 Relay Log 3. SQL 线程执行 Relay Log。同步模式：异步（默认，Master 不等 Slave）、半同步（至少一个 Slave 确认）、全同步（所有 Slave 确认）。问题：复制延迟、数据一致性。", explanation: "主从复制是高可用架构的基础。", tags: '["MySQL","主从复制","高可用"]' },
  { company: "", role: "DBA", category: "数据库", difficulty: "hard", question_text: "如何设计一个高可用的 MySQL 集群方案？", answer_text: "方案：1. 主从复制 + MHA（自动故障切换）2. MySQL Group Replication（多节点同步）3. InnoDB Cluster（官方方案）4. ProxySQL 读写分离。备份：mysqldump + binlog 增量。监控：慢查询、复制延迟、连接数。容量规划：分库分表（ShardingSphere）。", explanation: "高可用架构设计是 DBA 核心能力。", tags: '["MySQL","高可用","集群"]' },

  // ===== DevOps =====
  { company: "", role: "DevOps工程师", category: "容器化", difficulty: "medium", question_text: "Docker 和虚拟机有什么区别？什么时候该用 Docker？", answer_text: "Docker：容器级隔离，共享宿主内核，启动秒级，资源占用小。VM：完整 OS 隔离，独立内核，启动分钟级，资源占用大。Docker 适合：微服务、CI/CD、开发环境统一、快速扩缩容。VM 适合：强隔离需求、运行不同 OS、安全敏感场景。", explanation: "容器化是现代运维的基础。", tags: '["Docker","容器","虚拟机"]' },
  { company: "", role: "DevOps工程师", category: "CI/CD", difficulty: "medium", question_text: "如何设计一个完整的 CI/CD 流水线？", answer_text: "CI：代码提交 → 代码检查（Lint）→ 单元测试 → 构建镜像 → 推送镜像仓库。CD：镜像部署到测试环境 → 集成测试 → 人工审批 → 灰度发布（金丝雀/蓝绿）→ 全量发布 → 监控告警。工具链：GitHub Actions / GitLab CI + Docker + K8s + ArgoCD。", explanation: "CI/CD 是 DevOps 核心实践。", tags: '["CI/CD","DevOps","自动化"]' },
  { company: "", role: "DevOps工程师", category: "Kubernetes", difficulty: "hard", question_text: "Kubernetes 的核心组件有哪些？Pod 的生命周期是怎样的？", answer_text: "核心组件：API Server、etcd、Scheduler、Controller Manager、Kubelet、Kube-proxy。Pod 生命周期：Pending → Running → Succeeded/Failed。Pod 内部：Init Container → 主容器 → Sidecar。健康检查：livenessProbe（重启）、readinessProbe（流量）、startupProbe（启动）。", explanation: "K8s 是云原生的核心平台。", tags: '["Kubernetes","云原生","容器编排"]' },

  // ===== 市场营销 =====
  { company: "", role: "市场营销经理", category: "品牌营销", difficulty: "medium", question_text: "如何从0到1打造一个新品牌？需要考虑哪些关键要素？", answer_text: "1. 品牌定位：目标人群、核心价值主张、差异化 2. 品牌故事：创始人故事、使命愿景 3. 视觉系统：Logo、色彩、字体、IP形象 4. 传播策略：内容营销、KOL合作、事件营销 5. 用户口碑：社群运营、UGC激励 6. 衡量指标：品牌知名度、NPS、搜索指数。", explanation: "品牌建设是市场营销的核心。", tags: '["品牌","定位","营销策略"]' },
  { company: "", role: "市场营销经理", category: "数字营销", difficulty: "medium", question_text: "如何制定社交媒体营销策略？不同平台有什么差异？", answer_text: "策略：1. 明确目标（品效合一）2. 选平台（用户匹配）3. 内容规划（图文/短视频/直播）4. 投放优化（DOU+/信息流）5. 数据分析。平台差异：微信-私域+公众号；抖音-短视频+直播；小红书-种草+笔记；B站-长视频+社区；微博-热点+话题。", explanation: "社交媒体是数字营销的主战场。", tags: '["社交媒体","内容营销","平台运营"]' },

  // ===== 法律 =====
  { company: "", role: "法务顾问", category: "知识产权", difficulty: "medium", question_text: "软件著作权和专利有什么区别？企业应该如何选择保护方式？", answer_text: "软件著作权：自动取得，保护表达形式（代码），不保护思想，登记后便于维权。专利：需申请授权，保护技术方案，有排他性，保护期20年。建议：代码用著作权保护，核心算法/架构用专利保护，商业秘密保护不公开的技术。", explanation: "知识产权保护是科技企业法务重点。", tags: '["知识产权","软件著作权","专利"]' },

  // ===== 医疗 =====
  { company: "", role: "医疗AI工程师", category: "医疗AI", difficulty: "hard", question_text: "医疗AI产品需要满足哪些法规要求？FDA和NMPA的审批流程有什么区别？", answer_text: "FDA：SaMD分类（I/II/III类），II类需510(k)或De Novo，III类需PMA。NMPA：医疗器械注册（第一/二/三类），AI产品通常属第二类或第三类。共同要求：临床验证、数据安全、算法可解释性、变更管理。差异：FDA有De Novo创新通道，NMPA强调国产替代。", explanation: "医疗AI法规是产品落地的关键。", tags: '["医疗AI","FDA","NMPA","法规"]' },

  // ===== 游戏 =====
  { company: "", role: "游戏策划", category: "游戏设计", difficulty: "medium", question_text: "如何设计一个让玩家持续付费的游戏经济系统？", answer_text: "1. 货币分层：免费货币（日常获取）+ 付费货币 2. 价值锚点：首充礼包、限时折扣建立价格认知 3. 社交压力：排行榜、公会贡献 4. 沉没成本：成长系统、收集系统 5. 稀缺性：限定皮肤、赛季通行证 6. 平衡：付费不破坏核心体验（Pay for Fun, Not Pay to Win）。", explanation: "游戏经济系统设计是核心策划能力。", tags: '["游戏策划","经济系统","付费设计"]' },

  // ===== HR =====
  { company: "", role: "HR经理", category: "人才管理", difficulty: "medium", question_text: "如何搭建一套有效的绩效考核体系？", answer_text: "1. 选择方法：OKR（目标对齐）或 KPI（量化指标）或 360度评估 2. 指标设定：SMART原则，不超过5个核心指标 3. 考核周期：月度/季度/年度 4. 结果应用：薪酬调整、晋升、培训 5. 校准会议：避免评分偏差 6. 工具：绩效管理系统+定期1对1沟通。", explanation: "绩效管理是HR核心专业能力。", tags: '["绩效管理","OKR","KPI"]' },
];

console.log(`准备插入 ${questions.length} 道题目...`);

const insert = db.prepare(
  "INSERT INTO questions (company, role, category, difficulty, question_text, answer_text, explanation, tags) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
);

const insertMany = db.transaction((qs: typeof questions) => {
  for (const q of qs) {
    insert.run(q.company, q.role, q.category, q.difficulty, q.question_text, q.answer_text, q.explanation, q.tags);
  }
});

insertMany(questions);

const count = db.prepare("SELECT COUNT(*) as c FROM questions").get() as { c: number };
console.log(`✅ 成功插入 ${questions.length} 道题目，题库共 ${count.c} 道`);
db.close();
