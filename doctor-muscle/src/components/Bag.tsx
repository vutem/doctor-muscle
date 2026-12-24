import { useEffect, useRef, useState } from 'react'
import { lookup } from '../data/catalog'
import { UNITS, unitById } from '../data/units'
import { useDialog } from '../lib/hooks'
import { money, readQuote, subtotal } from '../lib/pricing'
import { Link, navigate } from '../lib/router'
import { chooseUnit, count, deleteList, removeLine, restoreList, saveList, set, useStore } from '../lib/store'
import { plural } from '../lib/text'
import { message, waLink } from '../lib/whatsapp'
import { describe, Icon, LineQty, Price, Visual } from './ui'

export function BagLines({ list }: { list: 'bag' | 'kit' }) {
  const lines = useStore((s) => s[list])
  const box = useRef<HTMLUListElement>(null)
  const remove = (id: string, i: number) => {
    removeLine(list, id)
    // O foco segue para o próximo item em vez de se perder.
    requestAnimationFrame(() => { const b = box.current?.querySelectorAll<HTMLElement>('.remover'); (b?.[Math.min(i, b.length - 1)] ?? document.querySelector<HTMLElement>('[data-vazio]'))?.focus() })
  }
  return (
    <ul className="linhas" ref={box}>
      {lines.map((l, i) => {
        const h = lookup(l.id)
        if (!h) return null
        const label = describe(h.product, h.variant)
        return (
          <li key={l.id}>
            <Visual product={h.product} variant={h.variant} />
            <div>
              <Link to={`/produto/${h.product.slug}?v=${l.id}`} onBefore={() => set({ drawer: false })}><strong>{h.product.name}</strong></Link>
              <span>{label.replace(h.product.name, '').replace(/^[ ,]+/, '')}</span>
              <Price id={l.id} />
            </div>
            <LineQty list={list} id={l.id} qty={l.qty} label={label} />
            <button className="texto remover" aria-label={`Remover ${label}`} onClick={() => remove(l.id, i)}>Remover</button>
          </li>
        )
      })}
    </ul>
  )
}
export function BagSummary() {
  const bag = useStore((s) => s.bag), unit = useStore((s) => s.unit), saved = useStore((s) => s.hasSaved), review = useStore((s) => s.unitReview)
  const t = subtotal(bag.map((l) => ({ cents: readQuote(unit, l.id).price?.cents ?? null, qty: l.qty })))
  const u = unitById(unit)
  return (
    <div className="resumo">
      <p className="resumo-unidade"><span>Loja</span><strong>{u ? u.name : 'Escolha ao consultar'}</strong><button className="texto" onClick={() => set({ panel: 'unidade' })}>{u ? 'Trocar' : 'Escolher loja'}</button></p>
      {review && u && <p className="aviso">Você mudou para {u.name}. A lista continua igual; preço e disponibilidade serão confirmados nessa loja.</p>}
      {t.known > 0 && <p><span>Subtotal dos itens com preço</span><strong>{money(t.cents)}</strong></p>}
      {t.pending > 0 && <p>{t.pending === 1 ? '1 produto aguarda' : `${t.pending} produtos aguardam`} preço da loja.</p>}
      <button className="botao cheio" onClick={() => set({ panel: 'consulta' })}>Revisar consulta<Icon name="seta" /></button>
      <div className="resumo-lista">
        <button className="texto" onClick={saveList}>Salvar lista neste dispositivo</button>
        {saved && <><button className="texto" onClick={restoreList}>Recuperar lista salva</button><button className="texto" onClick={deleteList}>Apagar lista salva</button></>}
      </div>
    </div>
  )
}
export function EmptyBag({ onGo }: { onGo?: () => void }) {
  const saved = useStore((s) => s.hasSaved)
  return (
    <div className="vazio">
      <p className="vazio-titulo">Sua sacola está livre.</p>
      <p>Junte suplementos e naturais na mesma lista e consulte a loja de uma vez.</p>
      <button className="botao cheio" data-vazio onClick={() => { onGo?.(); navigate('/categoria/tudo') }}>Continuar explorando</button>
      {saved && <button className="texto" onClick={restoreList}>Recuperar lista salva</button>}
    </div>
  )
}
export function Drawer() {
  const open = useStore((s) => s.drawer), bag = useStore((s) => s.bag), toast = useStore((s) => s.toast)
  const close = () => set({ drawer: false })
  const d = useDialog(open, close)
  return (
    <dialog className="gaveta" aria-labelledby="gaveta-titulo" {...d}>
      <div className="gaveta-corpo">
        <header><h2 id="gaveta-titulo">Minha sacola</h2><span>{plural(count(bag), 'item', 'itens')}</span><button className="so-icone" aria-label="Fechar sacola" onClick={close}><Icon name="fechar" /></button></header>
        {/* Com o painel aberto o resto da página fica inerte: o desfazer precisa morar aqui dentro. */}
        <div role="status">{open && toast && <p className="aviso-dentro">{toast.text}{toast.undo && <button className="texto" onClick={toast.undo}>Desfazer</button>}</p>}</div>
        {bag.length ? <><BagLines list="bag" /><BagSummary /><Link className="texto centro" to="/sacola" onBefore={close}>Abrir a página da sacola</Link></> : <EmptyBag onGo={close} />}
      </div>
    </dialog>
  )
}
function UnitList({ onPick }: { onPick?: () => void }) {
  const unit = useStore((s) => s.unit)
  return (
    <div className="unidades-lista">
      {UNITS.map((u) => (
        <button key={u.id} aria-pressed={unit === u.id} onClick={() => { chooseUnit(u.id); set({ announce: `Loja escolhida: ${u.name}` }); onPick?.() }}>
          <strong>{u.name}</strong><span>{u.city}</span><span>WhatsApp {u.phoneLabel}</span>{unit === u.id && <Icon name="certo" />}
        </button>
      ))}
    </div>
  )
}
export function UnitDialog() {
  const open = useStore((s) => s.panel === 'unidade')
  const close = () => set({ panel: null })
  const d = useDialog(open, close)
  return (
    <dialog className="painel" aria-labelledby="unidade-titulo" {...d}><div className="painel-corpo">
      <header><h2 id="unidade-titulo">Qual loja atende você?</h2><button className="so-icone" aria-label="Fechar" onClick={close}><Icon name="fechar" /></button></header>
      <p>Você pode trocar quando quiser. Sua lista continua igual.</p>
      <UnitList onPick={close} />
    </div></dialog>
  )
}
/** Revisão antes de sair do site. Só gera o link; a pessoa envia pelo próprio WhatsApp. */
export function ConsultDialog() {
  const open = useStore((s) => s.panel === 'consulta'), bag = useStore((s) => s.bag), unit = unitById(useStore((s) => s.unit))
  const close = () => set({ panel: null })
  const d = useDialog(open, close)
  const [copied, setCopied] = useState<'' | 'ok' | 'erro'>('')
  const text = unit ? message(unit, bag) : ''
  useEffect(() => setCopied(''), [text, open])
  useEffect(() => { if (open && unit) set({ unitReview: false }) }, [open, unit])
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied('ok') } catch { setCopied('erro') } }
  return (
    <dialog className="painel consulta" aria-labelledby="consulta-titulo" {...d}><div className="painel-corpo">
      <header><h2 id="consulta-titulo">Revise sua consulta</h2><button className="so-icone" aria-label="Fechar" onClick={close}><Icon name="fechar" /></button></header>
      <h3>Loja que vai responder</h3>
      <UnitList />
      {unit ? <>
        <h3 id="msg-t">Mensagem para {unit.name}</h3>
        <textarea readOnly aria-labelledby="msg-t" value={text} rows={Math.min(12, 5 + bag.length * 2)} />
        <p className="destino">Vai abrir o WhatsApp {unit.phoneLabel}, {unit.name}. Você revisa e envia por lá.</p>
        <div className="painel-acoes">
          <a className="botao cheio" id="continuar-whatsapp" href={waLink(unit, text)} target="_blank" rel="noopener noreferrer">Continuar no WhatsApp</a>
          <button className="botao claro" onClick={copy}>{copied === 'ok' ? 'Lista copiada' : 'Copiar lista'}</button>
        </div>
        <p role="status" className="aviso-copia">{copied === 'erro' ? 'O navegador não permitiu copiar. Selecione o texto acima e copie manualmente.' : copied === 'ok' ? 'Texto copiado para a área de transferência.' : ''}</p>
        <p className="nota">Sua lista fica guardada aqui se o aplicativo não abrir.</p>
      </> : <p>Escolha a loja para ver a mensagem pronta.</p>}
    </div></dialog>
  )
}
export function ToastBar() {
  const t = useStore((s) => s.toast), say = useStore((s) => s.announce)
  const drawer = useStore((s) => s.drawer)
  return <>
    <p className="oculto" role="status" aria-live="polite">{say}</p>
    {t && !drawer && <div className="aviso-flutuante" key={t.id}><span aria-hidden="true">{t.text}</span>{t.undo ? <button onClick={t.undo}>Desfazer</button> : t.bag ? <button onClick={() => set({ drawer: true, toast: null })}>Ver sacola</button> : null}</div>}
  </>
}
