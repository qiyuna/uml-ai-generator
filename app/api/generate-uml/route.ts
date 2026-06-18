import { deepseek } from "@ai-sdk/deepseek"
import { generateText } from "ai"

export const maxDuration = 60

const modelId = process.env.DEEPSEEK_MODEL || "deepseek-chat"

const diagramTypeConfig = {
  class: {
    label: "类图",
    mermaid: "classDiagram",
    instruction:
      "Use Mermaid classDiagram. Show classes, attributes, methods, inheritance, composition, aggregation, association, and dependency when appropriate.",
  },
  object: {
    label: "对象图",
    mermaid: "classDiagram",
    instruction:
      "Use Mermaid classDiagram to simulate an object diagram. Represent objects as instanceName:ClassName classes, include important slot values as attributes, and connect object instances.",
  },
  package: {
    label: "包图",
    mermaid: "flowchart LR",
    instruction:
      "Use Mermaid flowchart LR to represent UML package diagram. Use subgraph blocks as packages and arrows for dependencies. Labels should be Chinese when useful.",
  },
  composite: {
    label: "复合结构图",
    mermaid: "flowchart LR",
    instruction:
      "Use Mermaid flowchart LR to approximate UML composite structure diagram. Show internal parts, ports/interfaces, and connectors. Use subgraph for the containing component.",
  },
  usecase: {
    label: "用例图",
    mermaid: "flowchart LR",
    instruction:
      "Use Mermaid flowchart LR to represent UML use case diagram. Use actors as nodes, use cases as rounded nodes, system boundary as subgraph, and arrows/links for associations, include, or extend relationships.",
  },
  activity: {
    label: "活动图",
    mermaid: "flowchart TD",
    instruction:
      "Use Mermaid flowchart TD to represent UML activity diagram. Include start, actions, decisions, branches, merges, and end. Use Chinese labels.",
  },
  flowchart: {
    label: "流程图",
    mermaid: "flowchart TD",
    instruction:
      "Use Mermaid flowchart TD to represent a clear process flowchart. Include start/end nodes, process steps, decision diamonds, branch labels, and loops when appropriate. Use Chinese labels.",
  },
  architecture: {
    label: "技术架构图",
    mermaid: "flowchart LR",
    instruction:
      "Use Mermaid flowchart LR to represent a technical architecture diagram. Use subgraph blocks for layers such as frontend, API/backend, AI service, rendering, export, storage or external services. Show dependencies and request/data flow with labeled arrows. Use Chinese labels.",
  },
  functionStructure: {
    label: "功能结构图",
    mermaid: "flowchart TB",
    instruction:
      "Use Mermaid flowchart TB to draw a functional structure tree like a system menu/function hierarchy. Put exactly one system name node at the top, arrange first-level function modules below it, and connect second-level functions under their parent modules. Use rectangular nodes, straight hierarchical links, concise Chinese labels, and avoid technical architecture layers or dependency-style arrows.",
  },
  state: {
    label: "状态机图",
    mermaid: "stateDiagram-v2",
    instruction:
      "Use Mermaid stateDiagram-v2. Include [*] initial/final states, states, transitions, and trigger labels.",
  },
} as const

type DiagramType = keyof typeof diagramTypeConfig

function isDiagramType(value: unknown): value is DiagramType {
  return typeof value === "string" && value in diagramTypeConfig
}

function extractMermaid(text: string) {
  const fenced = text.match(/```(?:mermaid)?\s*([\s\S]*?)```/i)?.[1]
  const source = (fenced || text).trim()
  const start = source.search(
    /classDiagram|stateDiagram-v2|sequenceDiagram|flowchart|graph/i,
  )

  if (start === -1) {
    throw new Error("AI response did not contain Mermaid UML code.")
  }

  return source.slice(start).trim()
}

export async function POST(req: Request) {
  try {
    if (!process.env.DEEPSEEK_API_KEY) {
      return Response.json(
        { error: "缺少 DEEPSEEK_API_KEY，请检查 .env.local。" },
        { status: 500 },
      )
    }

    const { prompt, diagramType } = await req.json()
    if (!prompt || typeof prompt !== "string") {
      return Response.json({ error: "请输入需求描述。" }, { status: 400 })
    }
    if (!isDiagramType(diagramType)) {
      return Response.json({ error: "请选择有效的 UML 图类型。" }, { status: 400 })
    }

    const config = diagramTypeConfig[diagramType]
    const result = await generateText({
      model: deepseek(modelId),
      system: `You generate UML diagrams as Mermaid.

Return ONLY Mermaid code. Do not return markdown fences or explanations.

Selected diagram type: ${config.label}
Expected Mermaid style: ${config.mermaid}
Specific instruction: ${config.instruction}

Rules:
- Mermaid syntax must be valid.
- Keep all visible text in Chinese when the user writes Chinese.
- Use concise labels.
- Avoid unsupported Mermaid UML syntax.
- Do not include any note outside the diagram code.`,
      prompt: `请生成${config.label}。

用户需求：
${prompt}`,
    })

    return Response.json({
      diagram: extractMermaid(result.text),
      raw: result.text,
      diagramType,
      label: config.label,
    })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "生成 UML 图失败。"
    return Response.json({ error: message }, { status: 500 })
  }
}
