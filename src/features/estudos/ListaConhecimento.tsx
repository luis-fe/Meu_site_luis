import { Fragment, useState } from "react";
import { ChevronDown, Pencil, Trash2 } from "lucide-react";
import type { BaseConhecimento } from "../../services/api";
import "./ListaConhecimento.css";

interface Props {
  itens: BaseConhecimento[];
  areaNome: (id: number) => string;
  subNome: (id: number) => string;
  onEditar: (item: BaseConhecimento) => void;
  onExcluir: (item: BaseConhecimento) => void;
}

/** Web: tabela. Mobile: cards. Clicar mostra a descrição. */
export function ListaConhecimento({ itens, areaNome, subNome, onEditar, onExcluir }: Props) {
  const [aberto, setAberto] = useState<number | null>(null);
  const alternar = (id: number) => setAberto((a) => (a === id ? null : id));

  const Descricao = ({ item }: { item: BaseConhecimento }) =>
    item.descricao ? <p className="kl__desc">{item.descricao}</p> : <p className="kl__desc kl__desc--vazia">Sem descrição.</p>;

  return (
    <>
      {/* Web */}
      <div className="kl-table-wrap">
        <table className="kl-table">
          <thead>
            <tr>
              <th scope="col" className="kl-table__code">Código</th>
              <th scope="col">Área</th>
              <th scope="col">Subárea</th>
              <th scope="col">Conhecimento</th>
              <th scope="col" className="kl-table__actions"><span className="sr-only">Ações</span></th>
            </tr>
          </thead>
          <tbody>
            {itens.map((i) => {
              const open = aberto === i.id;
              return (
                <Fragment key={i.id}>
                  <tr className={`kl-table__row ${open ? "is-open" : ""}`} onClick={() => alternar(i.id)}>
                    <td className="kl-table__code"><span className="kl-code">{i.codigo}</span></td>
                    <td>{areaNome(i.area)}</td>
                    <td>{subNome(i.sub_area)}</td>
                    <td>
                      <button
                        type="button"
                        className="kl-toggle"
                        aria-expanded={open}
                        aria-controls={`kl-desc-${i.id}`}
                        onClick={(e) => { e.stopPropagation(); alternar(i.id); }}
                      >
                        <span>{i.conhecimento}</span>
                        <ChevronDown size={16} className="kl-chevron" aria-hidden="true" />
                      </button>
                    </td>
                    <td className="kl-table__actions" onClick={(e) => e.stopPropagation()}>
                      <span className="kl-actions">
                        <button type="button" className="kl-icon-btn" onClick={() => onEditar(i)} aria-label={`Editar ${i.codigo}`} title="Editar">
                          <Pencil size={16} />
                        </button>
                        <button type="button" className="kl-icon-btn kl-icon-btn--danger" onClick={() => onExcluir(i)} aria-label={`Excluir ${i.codigo}`} title="Excluir">
                          <Trash2 size={16} />
                        </button>
                      </span>
                    </td>
                  </tr>
                  {open && (
                    <tr className="kl-table__detail" id={`kl-desc-${i.id}`}>
                      <td colSpan={5}><Descricao item={i} /></td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile */}
      <ul className="kl-cards">
        {itens.map((i) => {
          const open = aberto === i.id;
          return (
            <li key={i.id} className={`kl-card ${open ? "is-open" : ""}`}>
              <button
                type="button"
                className="kl-card__btn"
                aria-expanded={open}
                aria-controls={`kl-card-desc-${i.id}`}
                onClick={() => alternar(i.id)}
              >
                <span className="kl-card__top">
                  <span className="kl-code">{i.codigo}</span>
                  <ChevronDown size={18} className="kl-chevron" aria-hidden="true" />
                </span>
                <span className="kl-card__title">{i.conhecimento}</span>
                <span className="kl-card__meta">
                  <span className="tag tag--blue">{areaNome(i.area)}</span>
                  <span className="tag">{subNome(i.sub_area)}</span>
                </span>
              </button>
              {open && (
                <div id={`kl-card-desc-${i.id}`} className="kl-card__desc">
                  <Descricao item={i} />
                  <div className="kl-card__actions">
                    <button type="button" className="kl-card__action" onClick={() => onEditar(i)}>
                      <Pencil size={16} aria-hidden="true" /> Editar
                    </button>
                    <button type="button" className="kl-card__action kl-card__action--danger" onClick={() => onExcluir(i)}>
                      <Trash2 size={16} aria-hidden="true" /> Excluir
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
