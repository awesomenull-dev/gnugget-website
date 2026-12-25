export default function PageHead({ eyebrow, title, lead }) {
  return (
    <section className="page-head">
      {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
      <h1>{title}</h1>
      {lead ? <p className="page-lead">{lead}</p> : null}
    </section>
  )
}
