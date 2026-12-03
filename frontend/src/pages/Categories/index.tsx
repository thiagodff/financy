import { useQuery } from "@apollo/client/react"
import { useState } from "react"
import { DeleteConfirmation } from "@/components/delete-confirmation"
import { CategoryModal } from "@/components/category-modal"
import { deleteEntity } from "@/lib/delete-entity"
import type { Category } from "@/types/finance"
import { Plus } from "lucide-react"
import { LabelButton } from "@/components/label-button"
import { GET_CATEGORIES } from "@/lib/graphql/queries/Categories"
import { CategoryCard } from "./components/CategoryCard"
import { CategoryStats } from "./components/CategoryStats"

export function Categories() {
  const [selected, setSelected] = useState<Category | null>(null)
  const [notice, setNotice] = useState("")
  const [editor, setEditor] = useState<{ category?: Category } | null>(null)
  const { data, loading, error, refetch } = useQuery(GET_CATEGORIES, {
    fetchPolicy: "network-only",
  })

  return (
    <main className="flex flex-col gap-8 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl leading-8 font-bold">Categorias</h1>
          <p className="text-base leading-6 text-gray-600">
            Organize suas transações por categorias
          </p>
        </div>
        <LabelButton
          size="sm"
          icon={Plus}
          onClick={() => {
            setNotice("")
            setEditor({})
          }}
        >
          Nova categoria
        </LabelButton>
      </div>
      {notice && (
        <p role="status" className="text-sm text-brand-base">
          {notice}
        </p>
      )}
      {loading && !data ? (
        <>
          <p role="status" className="sr-only">
            Carregando categorias...
          </p>
          <div aria-hidden className="grid gap-6 lg:grid-cols-3">
            {[0, 1, 2].map((key) => (
              <div
                key={key}
                className="flex animate-pulse flex-col gap-2 rounded-xl border border-gray-200 bg-white p-6"
              >
                <span className="h-8 w-1/2 rounded bg-gray-200" />
                <span className="h-4 w-3/4 rounded bg-gray-200" />
              </div>
            ))}
          </div>
        </>
      ) : error || !data ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-4 rounded-xl border border-gray-200 bg-white p-6"
        >
          <p className="text-sm text-gray-600">
            Não foi possível carregar as categorias. Tente novamente.
          </p>
          <LabelButton
            variant="outline"
            onClick={() => {
              void refetch().catch(() => {})
            }}
          >
            Tentar novamente
          </LabelButton>
        </div>
      ) : (
        <>
          <CategoryStats data={data} />
          {data.getCategories.length ? (
            <section
              aria-label="Lista de categorias"
              className="grid items-stretch gap-4 md:grid-cols-2 lg:grid-cols-4"
            >
              {[...data.getCategories]
                .sort((a, b) => a.title.localeCompare(b.title, "pt-BR"))
                .map((category) => (
                  <CategoryCard
                    key={category.id}
                    category={category}
                    onDelete={(category) => {
                      setNotice("")
                      setSelected(category)
                    }}
                    onEdit={(category) => {
                      setNotice("")
                      setEditor({ category })
                    }}
                  />
                ))}
            </section>
          ) : (
            <p className="rounded-xl border border-gray-200 bg-white p-6 text-sm leading-6 text-gray-500">
              Você ainda não tem categorias cadastradas.
            </p>
          )}
        </>
      )}
      <DeleteConfirmation
        open={Boolean(selected)}
        title="Excluir categoria?"
        description={`Deseja excluir a categoria “${selected?.title ?? ""}”? As transações serão preservadas e ficarão sem categoria. Esta ação não pode ser desfeita.`}
        onClose={() => setSelected(null)}
        onConfirm={async () => {
          if (selected) {
            await deleteEntity("category", selected.id)
            setNotice("Categoria excluída com sucesso.")
          }
        }}
      />
      <CategoryModal
        open={editor !== null}
        category={editor?.category}
        onClose={() => setEditor(null)}
        onSaved={() => setNotice("Categoria salva com sucesso.")}
      />
    </main>
  )
}
