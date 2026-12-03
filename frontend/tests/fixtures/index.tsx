import { createRoot } from "react-dom/client"
import type { ComponentType } from "react"
import "../../src/index.css"

const fixtures = import.meta.glob<{ default: ComponentType }>("./*-fixture.tsx")
const name = new URLSearchParams(location.search).get("component")
const load = fixtures[`./${name}-fixture.tsx`]
if (!load) throw new Error(`Unknown component fixture: ${name}`)
const { default: Fixture } = await load()
createRoot(document.getElementById("root")!).render(<Fixture />)
