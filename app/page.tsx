"use client"

import mermaid from "mermaid"
import { toBlob, toPng } from "html-to-image"
import { useEffect, useMemo, useRef, useState } from "react"

const diagramTypes = [
  { value: "class", label: "类图", hint: "展示类、属性、方法和类之间关系" },
  { value: "object", label: "对象图", hint: "展示某一时刻的对象实例和链接" },
  { value: "package", label: "包图", hint: "展示模块、包和依赖关系" },
  {
    value: "composite",
    label: "复合结构图",
    hint: "展示组件内部结构、端口和协作关系",
  },
  { value: "usecase", label: "用例图", hint: "展示参与者和系统用例" },
  { value: "activity", label: "活动图", hint: "展示流程、判断和并行动作" },
  { value: "flowchart", label: "流程图", hint: "展示步骤、判断、分支和处理流程" },
  { value: "architecture", label: "技术架构图", hint: "展示系统分层、模块关系和技术组件" },
  { value: "functionStructure", label: "功能结构图", hint: "展示顶部系统名称、一级功能菜单和下级功能" },
  { value: "state", label: "状态机图", hint: "展示状态和状态迁移" },
] as const

const examples: Record<(typeof diagramTypes)[number]["value"], string> = {
  class: `生成一个用户登录系统的 UML 类图。

类：
- User：id、username、passwordHash、email
- AuthService：login()、logout()、validateToken()
- Token：value、expiredAt

关系：
- AuthService 依赖 User
- AuthService 创建 Token
- User 拥有多个 Token`,
  object: `生成一个电商订单场景的对象图。

对象：
- user001: User，name=张三
- order2024: Order，status=待支付
- productA: Product，name=键盘
- productB: Product，name=鼠标

关系：
- user001 创建 order2024
- order2024 包含 productA 和 productB`,
  package: `生成一个在线教育系统的包图。

包：
- 用户管理
- 课程管理
- 订单支付
- 学习进度
- 通知服务

关系：
- 课程管理依赖用户管理
- 订单支付依赖课程管理
- 学习进度依赖课程管理
- 通知服务被订单支付和学习进度调用`,
  composite: `生成一个支付网关的复合结构图。

内部结构：
- API 接入层
- 风控模块
- 支付路由
- 第三方支付适配器
- 回调处理器

关系：
- API 接入层调用风控模块
- 风控通过后进入支付路由
- 支付路由连接第三方支付适配器
- 第三方支付适配器回调到回调处理器`,
  usecase: `生成一个图书馆管理系统的用例图。

参与者：
- 读者
- 图书管理员
- 系统管理员

用例：
- 查询图书
- 借阅图书
- 归还图书
- 管理图书信息
- 管理用户

关系：
- 读者可以查询、借阅、归还图书
- 图书管理员可以管理图书信息
- 系统管理员可以管理用户`,
  activity: `生成一个用户注册流程的活动图。

流程：
1. 用户填写注册信息
2. 系统校验邮箱格式
3. 如果邮箱无效，提示重新填写
4. 如果邮箱有效，发送验证码
5. 用户输入验证码
6. 系统校验验证码
7. 校验成功后创建账号
8. 注册完成`,
  flowchart: `生成一个订单处理流程图。

流程：
1. 用户提交订单
2. 系统校验订单信息
3. 判断库存是否充足
4. 如果库存不足，提示用户修改订单
5. 如果库存充足，进入支付流程
6. 判断支付是否成功
7. 支付成功后生成订单并通知仓库发货
8. 支付失败则提示用户重新支付或取消订单`,
  architecture: `生成一个 UML 风格的技术架构图，内容围绕本项目“UML 图智能生成系统”。

要求展示：
- 浏览器前端
- Next.js 页面层
- API 路由层
- DeepSeek 模型服务
- Mermaid 本地渲染层
- 导出模块
- 高级导出面板

关系：
- 浏览器前端调用 Next.js 页面层
- 页面层向 API 路由层发送生成请求
- API 路由层调用 DeepSeek 模型服务
- 页面层将 Mermaid 代码交给本地渲染层
- 页面层调用导出模块和高级导出面板`,
  functionStructure: `生成一个类似“系统功能结构树”的功能结构图，样式参考：顶部是系统名称，下方横向排列一级功能模块，部分一级功能继续向下连接二级功能。

系统名称：
- UML 图智能生成系统

一级功能模块：
- 选择图类型
- 输入需求
- 生成图形
- 查看图形
- 导出文件
- 高级导出
- 状态提示
- 错误处理

二级功能：
- 选择图类型下面包含：类图、对象图、包图、复合结构图、用例图、活动图、流程图、状态机图、技术架构图、功能结构图
- 导出文件下面包含：PNG、SVG、Mermaid 源码
- 高级导出下面包含：文件名、格式、缩放、宽高、DPI、透明背景、网格背景

要求：
- 最上方只有一个系统名称节点
- 一级功能节点在系统名称下方横向展开
- 二级功能节点挂在对应一级功能节点下方
- 使用矩形节点和连线，不要画成技术架构图`,
  state: `生成一个订单生命周期的状态机图。

状态：
- 待付款
- 已付款
- 已发货
- 已完成
- 已取消
- 已退款

迁移：
- 支付成功：待付款 -> 已付款
- 用户取消：待付款 -> 已取消
- 商家发货：已付款 -> 已发货
- 用户确认收货：已发货 -> 已完成
- 退款成功：已付款 -> 已退款`,
}

type DiagramType = keyof typeof examples
type ExportFormat = "png" | "svg" | "mermaid"

const baseMermaidConfig = {
  startOnLoad: false,
  securityLevel: "loose" as const,
  theme: "default" as const,
  themeVariables: {
    fontFamily: "Arial, SimSun, sans-serif",
  },
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 100)
}

function downloadDataUrl(dataUrl: string, filename: string) {
  const link = document.createElement("a")
  link.href = dataUrl
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function getSvgWithXmlns(svg: SVGSVGElement) {
  const cloned = svg.cloneNode(true) as SVGSVGElement
  if (!cloned.getAttribute("xmlns")) {
    cloned.setAttribute("xmlns", "http://www.w3.org/2000/svg")
  }
  return new XMLSerializer().serializeToString(cloned)
}

function defaultExportName(label = "UML图") {
  const time = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")
  return `${label}-${time}`
}

function extensionFor(format: ExportFormat) {
  if (format === "mermaid") return "mmd"
  return format
}

export default function Home() {
  const diagramRef = useRef<HTMLDivElement | null>(null)
  const [diagramType, setDiagramType] = useState<DiagramType>("class")
  const [prompt, setPrompt] = useState(examples.class)
  const [status, setStatus] = useState("请选择图类型，输入需求后点击生成。")
  const [error, setError] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [diagram, setDiagram] = useState("")
  const [svgMarkup, setSvgMarkup] = useState("")
  const [exportFormat, setExportFormat] = useState<ExportFormat>("png")
  const [showAdvancedExport, setShowAdvancedExport] = useState(false)
  const [advancedName, setAdvancedName] = useState("")
  const [advancedFormat, setAdvancedFormat] = useState<ExportFormat>("png")
  const [advancedScale, setAdvancedScale] = useState(2)
  const [advancedWidth, setAdvancedWidth] = useState("")
  const [advancedHeight, setAdvancedHeight] = useState("")
  const [advancedDpi, setAdvancedDpi] = useState(144)
  const [transparentBg, setTransparentBg] = useState(false)
  const [gridBg, setGridBg] = useState(false)

  const currentType = useMemo(
    () => diagramTypes.find((item) => item.value === diagramType),
    [diagramType],
  )

  useEffect(() => {
    mermaid.initialize(baseMermaidConfig)
  }, [])

  useEffect(() => {
    if (!diagram || !diagramRef.current) return

    let cancelled = false

    async function renderDiagram() {
      try {
        setError("")
        mermaid.initialize(baseMermaidConfig)
        const id = `uml-${Date.now()}`
        const { svg } = await mermaid.render(id, diagram)
        if (!cancelled && diagramRef.current) {
          diagramRef.current.innerHTML = svg
          const renderedSvg = diagramRef.current.querySelector("svg")
          setSvgMarkup(renderedSvg ? getSvgWithXmlns(renderedSvg) : svg)
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "UML 图渲染失败，请换一种描述重试。"
        setError(`渲染失败：${message}`)
        setSvgMarkup("")
      }
    }

    renderDiagram()

    return () => {
      cancelled = true
    }
  }, [diagram])

  function handleTypeChange(nextType: DiagramType) {
    setDiagramType(nextType)
    setPrompt(examples[nextType])
    setStatus(
      `已切换为${diagramTypes.find((item) => item.value === nextType)?.label}。`,
    )
    setError("")
  }

  async function generateDiagram(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = prompt.trim()
    if (!trimmed || isGenerating) return

    setIsGenerating(true)
    setError("")
    setStatus(`正在生成${currentType?.label || "UML 图"}...`)

    try {
      const response = await fetch("/api/generate-uml", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: trimmed, diagramType }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "生成失败")
      }

      setDiagram(data.diagram)
      setAdvancedName(defaultExportName(currentType?.label))
      setStatus(`${currentType?.label || "UML 图"}已生成，可以导出。`)
    } catch (err) {
      const message = err instanceof Error ? err.message : "生成失败"
      setError(`生成失败：${message}`)
      setStatus("")
    } finally {
      setIsGenerating(false)
    }
  }

  async function exportSvg(filename: string, content = svgMarkup) {
    if (!content) throw new Error("请先生成 UML 图。")
    const blob = new Blob([content], {
      type: "image/svg+xml;charset=utf-8",
    })
    downloadBlob(blob, filename)
  }

  async function exportPng(filename: string, options?: {
    scale?: number
    width?: number
    height?: number
    transparent?: boolean
    grid?: boolean
  }) {
    if (!diagramRef.current) throw new Error("请先生成 UML 图。")

    const node = diagramRef.current
    const width = options?.width || node.scrollWidth || node.offsetWidth
    const height = options?.height || node.scrollHeight || node.offsetHeight
    const backgroundColor = options?.transparent ? "transparent" : "#ffffff"
    const backgroundImage = options?.grid
      ? "linear-gradient(#e6ebf2 1px, transparent 1px), linear-gradient(90deg, #e6ebf2 1px, transparent 1px)"
      : "none"

    const blob = await toBlob(node, {
      backgroundColor,
      cacheBust: true,
      pixelRatio: options?.scale || 2,
      width,
      height,
      style: {
        margin: "0",
        backgroundColor,
        backgroundImage,
        backgroundSize: options?.grid ? "20px 20px" : "auto",
      },
    })
    if (!blob) throw new Error("PNG 导出失败。")
    downloadBlob(blob, filename)
  }

  async function exportMermaid(filename: string) {
    if (!diagram) throw new Error("请先生成 UML 图。")
    const blob = new Blob([diagram], {
      type: "text/plain;charset=utf-8",
    })
    downloadBlob(blob, filename)
  }

  async function handleQuickExport() {
    try {
      const name = `${defaultExportName(currentType?.label)}.${extensionFor(
        exportFormat,
      )}`
      if (exportFormat === "svg") {
        await exportSvg(name)
        setStatus("SVG 文件已导出。")
      } else if (exportFormat === "png") {
        await exportPng(name)
        setStatus("PNG 文件已导出。")
      } else {
        await exportMermaid(name)
        setStatus("Mermaid 源码已导出。")
      }
      setError("")
    } catch (err) {
      const message = err instanceof Error ? err.message : "导出失败"
      setError(`导出失败：${message}`)
    }
  }

  async function handleAdvancedExport() {
    try {
      const baseName = advancedName.trim() || defaultExportName(currentType?.label)
      const filename = `${baseName}.${extensionFor(advancedFormat)}`
      const width = advancedWidth ? Number(advancedWidth) : undefined
      const height = advancedHeight ? Number(advancedHeight) : undefined
      const dpiScale = Math.max(0.25, Number(advancedDpi) / 72)
      const scale = Math.max(0.25, Number(advancedScale) || dpiScale)

      if (advancedFormat === "svg") {
        await exportSvg(filename)
      } else if (advancedFormat === "png") {
        await exportPng(filename, {
          scale,
          width,
          height,
          transparent: transparentBg,
          grid: gridBg,
        })
      } else {
        await exportMermaid(filename)
      }
      setStatus("高级导出完成。")
      setError("")
      setShowAdvancedExport(false)
    } catch (err) {
      const message = err instanceof Error ? err.message : "高级导出失败"
      setError(`高级导出失败：${message}`)
    }
  }

  async function copyPngPreview() {
    if (!diagramRef.current) return
    const dataUrl = await toPng(diagramRef.current, {
      backgroundColor: transparentBg ? "transparent" : "#ffffff",
      pixelRatio: advancedScale,
    })
    downloadDataUrl(dataUrl, `${advancedName || defaultExportName(currentType?.label)}-预览.png`)
  }

  return (
    <main className="app-shell">
      <section className="sidebar">
        <header className="header">
          <h1 className="title">UML 图生成 Demo</h1>
          <p className="subtitle">
            选择 UML 图类型，输入中文需求，DeepSeek 会生成并在右侧展示图形。
          </p>
        </header>

        <form className="chat-form" onSubmit={generateDiagram}>
          <label className="field-label" htmlFor="diagram-type">
            UML 图类型
          </label>
          <select
            id="diagram-type"
            className="type-select"
            value={diagramType}
            onChange={(event) =>
              handleTypeChange(event.target.value as DiagramType)
            }
            disabled={isGenerating}
          >
            <optgroup label="结构图">
              <option value="class">类图</option>
              <option value="object">对象图</option>
              <option value="package">包图</option>
              <option value="composite">复合结构图</option>
              <option value="functionStructure">功能结构图</option>
            </optgroup>
            <optgroup label="行为图">
              <option value="usecase">用例图</option>
              <option value="activity">活动图</option>
              <option value="flowchart">流程图</option>
              <option value="architecture">技术架构图</option>
              <option value="state">状态机图</option>
            </optgroup>
          </select>

          <div className="type-hint">{currentType?.hint}</div>

          <label className="field-label" htmlFor="prompt">
            需求描述
          </label>
          <textarea
            id="prompt"
            className="prompt-box"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="请描述你想生成的 UML 图..."
          />

          <div className={`status ${error ? "error" : ""}`}>
            {error || status}
          </div>

          <div className="actions">
            <button
              className="button"
              type="submit"
              disabled={isGenerating || !prompt.trim()}
            >
              {isGenerating ? "生成中..." : `生成${currentType?.label || "UML 图"}`}
            </button>
            <button
              className="button secondary"
              type="button"
              onClick={() => setPrompt(examples[diagramType])}
              disabled={isGenerating}
            >
              填入示例
            </button>
          </div>
        </form>
      </section>

      <section className="canvas-area">
        <div className="canvas-toolbar">
          <div>
            <strong>{currentType?.label}</strong>
            <span>{currentType?.hint}</span>
          </div>
          <div className="export-controls">
            <label htmlFor="export-format">导出格式</label>
            <select
              id="export-format"
              className="export-select"
              value={exportFormat}
              onChange={(event) =>
                setExportFormat(event.target.value as ExportFormat)
              }
              disabled={!diagram}
            >
              <option value="png">PNG 图片</option>
              <option value="svg">SVG 矢量图</option>
              <option value="mermaid">Mermaid 源码</option>
            </select>
            <button
              className="button export-button"
              type="button"
              onClick={handleQuickExport}
              disabled={!diagram}
            >
              导出
            </button>
            <button
              className="button secondary export-button"
              type="button"
              onClick={() => {
                setAdvancedName(defaultExportName(currentType?.label))
                setAdvancedFormat(exportFormat)
                setShowAdvancedExport(true)
              }}
              disabled={!diagram}
            >
              高级
            </button>
          </div>
        </div>
        <div className="drawio-frame">
          {diagram ? (
            <div ref={diagramRef} className="uml-output" />
          ) : (
            <div className="diagram-placeholder">
              生成后的 UML 图会显示在这里
            </div>
          )}
        </div>
      </section>

      {showAdvancedExport && (
        <div className="modal-backdrop" role="presentation">
          <div className="advanced-panel" role="dialog" aria-modal="true">
            <header className="advanced-header">
              <div>
                <h2>高级导出</h2>
                <p>自定义文件名、格式、缩放和画布参数。</p>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setShowAdvancedExport(false)}
              >
                关闭
              </button>
            </header>

            <div className="advanced-grid">
              <label>
                文件名
                <input
                  value={advancedName}
                  onChange={(event) => setAdvancedName(event.target.value)}
                  placeholder="请输入文件名"
                />
              </label>
              <label>
                格式
                <select
                  value={advancedFormat}
                  onChange={(event) =>
                    setAdvancedFormat(event.target.value as ExportFormat)
                  }
                >
                  <option value="png">PNG 图片</option>
                  <option value="svg">SVG 矢量图</option>
                  <option value="mermaid">Mermaid 源码</option>
                </select>
              </label>
              <label>
                缩放倍数
                <input
                  type="number"
                  min="0.25"
                  max="6"
                  step="0.25"
                  value={advancedScale}
                  onChange={(event) =>
                    setAdvancedScale(Number(event.target.value))
                  }
                />
              </label>
              <label>
                DPI
                <input
                  type="number"
                  min="72"
                  max="600"
                  step="1"
                  value={advancedDpi}
                  onChange={(event) => setAdvancedDpi(Number(event.target.value))}
                />
              </label>
              <label>
                宽度(px)
                <input
                  value={advancedWidth}
                  onChange={(event) => setAdvancedWidth(event.target.value)}
                  placeholder="自动"
                />
              </label>
              <label>
                高度(px)
                <input
                  value={advancedHeight}
                  onChange={(event) => setAdvancedHeight(event.target.value)}
                  placeholder="自动"
                />
              </label>
            </div>

            <div className="advanced-options">
              <label>
                <input
                  type="checkbox"
                  checked={transparentBg}
                  onChange={(event) => setTransparentBg(event.target.checked)}
                />
                透明背景
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={gridBg}
                  onChange={(event) => setGridBg(event.target.checked)}
                />
                网格背景
              </label>
            </div>

            <footer className="advanced-actions">
              <button
                type="button"
                className="button secondary"
                onClick={copyPngPreview}
                disabled={advancedFormat !== "png"}
              >
                导出预览PNG
              </button>
              <button
                type="button"
                className="button secondary"
                onClick={() => setShowAdvancedExport(false)}
              >
                取消
              </button>
              <button type="button" className="button" onClick={handleAdvancedExport}>
                确认导出
              </button>
            </footer>
          </div>
        </div>
      )}
    </main>
  )
}
