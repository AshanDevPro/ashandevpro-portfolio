const gradients = ['project-preview-purple', 'project-preview-blue', 'project-preview-orange']

/** Picture at the top of a card. Shows a gradient while there is no image. */
function CardPreview({ image, index }: { image?: string; index: number }) {
  return (
    <div className={`project-preview ${gradients[index % gradients.length]}`} aria-hidden="true">
      {image && <img src={image} alt="" loading="lazy" decoding="async" />}
    </div>
  )
}

export default CardPreview
