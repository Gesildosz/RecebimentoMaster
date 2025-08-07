import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { TypeIcon as type, LucideIcon } from 'lucide-react'

interface CardData {
  title: string
  value: number
  colorClass: string
  icon: LucideIcon
  animationClass?: string
}

interface DashboardCardsProps {
  receiptCards: CardData[]
  statusCards: CardData[]
  onCardClick: (cardTitle: string, cardType: 'receipt' | 'status') => void // Novo prop
}

export function DashboardCards({ receiptCards, statusCards, onCardClick }: DashboardCardsProps) {
  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-3xl font-extrabold mb-6 text-foreground">Visão do Recebimento CD</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {receiptCards.map((card, index) => (
            <Card
              key={index}
              className={cn(
                "flex flex-col justify-between p-4 rounded-xl shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl cursor-pointer", // Adicionado cursor-pointer
                card.colorClass
              )}
              onClick={() => onCardClick(card.title, 'receipt')} // Adicionado onClick
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-base font-semibold text-white flex items-center gap-2">
                  {card.icon && <card.icon className="h-5 w-5" />}
                  {card.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold text-white mt-2">{card.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-3xl font-extrabold mb-6 text-foreground">Status dos Veículos</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {statusCards.map((card, index) => (
            <Card
              key={index}
              className={cn(
                "flex flex-col justify-between p-4 rounded-xl shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl cursor-pointer", // Adicionado cursor-pointer
                card.colorClass
              )}
              onClick={() => onCardClick(card.title, 'status')} // Adicionado onClick
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-base font-semibold text-white flex items-center gap-2">
                  {card.icon && <card.icon className="h-5 w-5" />}
                  {card.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold text-white mt-2">{card.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
