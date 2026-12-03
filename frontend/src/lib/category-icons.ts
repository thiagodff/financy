import {
  BookOpen,
  BriefcaseBusiness,
  CarFront,
  CircleHelp,
  Dumbbell,
  Gift,
  HeartPulse,
  House,
  Luggage,
  Mailbox,
  PawPrint,
  PiggyBank,
  Plane,
  ReceiptText,
  ShoppingCart,
  Tags,
  Ticket,
  ToolCase,
  Utensils,
  Wallet,
  Zap,
} from "lucide-react"

export const categoryIconOptions = [
  { value: "briefcase-business", label: "Trabalho", Icon: BriefcaseBusiness },
  { value: "car-front", label: "Transporte", Icon: CarFront },
  { value: "heart-pulse", label: "Saúde", Icon: HeartPulse },
  { value: "piggy-bank", label: "Investimento", Icon: PiggyBank },
  { value: "shopping-cart", label: "Mercado", Icon: ShoppingCart },
  { value: "ticket", label: "Entretenimento", Icon: Ticket },
  { value: "tool-case", label: "Utilidades", Icon: ToolCase },
  { value: "utensils", label: "Alimentação", Icon: Utensils },
  { value: "paw-print", label: "Pets", Icon: PawPrint },
  { value: "house", label: "Casa", Icon: House },
  { value: "gift", label: "Presentes", Icon: Gift },
  { value: "dumbbell", label: "Academia", Icon: Dumbbell },
  { value: "book-open", label: "Educação", Icon: BookOpen },
  { value: "luggage", label: "Viagem", Icon: Luggage },
  { value: "mailbox", label: "Correspondência", Icon: Mailbox },
  { value: "receipt-text", label: "Contas", Icon: ReceiptText },
]

export const normalizeCategoryIcon = (name: string) =>
  name
    .replace(/^Icon\//i, "")
    .replace(/[^a-z]/gi, "")
    .toLowerCase()
export const categoryIcons = Object.fromEntries(
  categoryIconOptions.map(({ value, Icon }) => [
    normalizeCategoryIcon(value),
    Icon,
  ])
)
Object.assign(categoryIcons, {
  car: CarFront,
  home: House,
  toolbox: ToolCase,
  plane: Plane,
  tags: Tags,
  wallet: Wallet,
  zap: Zap,
})

export function getCategoryIcon(name = "") {
  return categoryIcons[normalizeCategoryIcon(name)] ?? CircleHelp
}
