export const services = [
  {
    id: "ai-strategy-consulting",
    title: "AI Strategy Consulting",
    description: "We work with your team to identify high-impact AI opportunities and create actionable roadmaps.",
  },
  {
    id: "llm-integration",
    title: "LLM Integration",
    description: "Deploy large language models tailored to your specific use cases and requirements.",
  },
  {
    id: "prompt-engineering",
    title: "Prompt Engineering",
    description: "Design effective prompts and workflows to maximize AI system performance and reliability.",
  },
  {
    id: "infrastructure-setup",
    title: "Infrastructure Setup",
    description: "Build scalable, secure infrastructure for your AI applications from the ground up.",
  },
  {
    id: "team-training",
    title: "Team Training",
    description: "Equip your team with the knowledge and skills to work effectively with AI technologies.",
  },
  {
    id: "continuous-improvement",
    title: "Continuous Improvement",
    description: "Monitor, analyze, and optimize your AI systems for peak performance over time.",
  },
] as const

export type ServiceId = (typeof services)[number]["id"]

export const journeyPath = "/canvas/journey"
export const servicesSection = "services"

export function servicesLink(ids: readonly ServiceId[], target: ServiceId | typeof servicesSection = servicesSection) {
  const query = ids.length ? "?" + new URLSearchParams({ services: ids.join(",") }).toString() : ""
  return "/" + query + "#" + target
}
