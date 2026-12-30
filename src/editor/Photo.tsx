import { useLayoutEffect, useRef, useState } from 'react'
import { Camera, Upload } from 'lucide-react'
import type { Resume } from '../resume/model'
import './photo.css'

type Photo = Resume['photo']
type Props = { photo: Photo; change: (value: Photo) => void }

export function PhotoControl({ photo, change }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [image, setImage] = useState<HTMLImageElement>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const uploaded = photo && photo !== 'blank'
  async function load(file: File) {
    setError('')
    setBusy(true)
    try {
      const { readPhoto } = await import('../imports/photo')
      setImage(await readPhoto(file))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not open this photo.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="photoControl">
      <button
        type="button"
        role="switch"
        aria-checked={!!photo}
        aria-label="Passport photo"
        disabled={busy}
        onClick={() => {
          setError('')
          change(photo ? undefined : 'blank')
        }}
      >
        <Camera /> Passport photo <span className="photoSwitch" />
      </button>
      {photo && (
        <>
          <div className="photoChoice">
            {uploaded ? <img src={photo} alt="Selected portrait" /> : <span aria-hidden="true" />}
            <div>
              <b>{uploaded ? 'Uploaded photo' : 'Blank photo space'}</b>
              <br />
              35 × 45 mm · Top right
            </div>
          </div>
          <p>
            {uploaded
              ? 'Only the cropped image is saved on this device.'
              : 'Print at 100% and attach a physical photo here, or upload one below.'}
          </p>
          <input
            ref={input}
            type="file"
            hidden
            aria-label="Choose photo"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const file = e.currentTarget.files?.[0]
              e.currentTarget.value = ''
              if (file) void load(file)
            }}
          />
          <button className="photoUpload" disabled={busy} onClick={() => input.current?.click()}>
            <Upload />
            {busy ? 'Opening…' : uploaded ? 'Replace photo' : 'Upload photo'}
          </button>
          {uploaded && (
            <button
              disabled={busy}
              onClick={() => {
                setError('')
                change('blank')
              }}
            >
              Use blank space
            </button>
          )}
          {error && <p role="alert">{error}</p>}
          {image && (
            <Crop
              image={image}
              close={(value) => {
                setImage(undefined)
                if (value) change(value)
              }}
            />
          )}
        </>
      )}
    </div>
  )
}

function Crop({ image, close }: { image: HTMLImageElement; close: (value?: Photo) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [zoom, setZoom] = useState(100)
  const [x, setX] = useState(50)
  const [y, setY] = useState(50)
  const w = image.naturalWidth,
    h = image.naturalHeight
  const scale = (Math.max(420 / w, 540 / h) * zoom) / 100
  useLayoutEffect(() => {
    dialog.current?.showModal()
  }, [])
  useLayoutEffect(() => {
    const ctx = canvas.current!.getContext('2d')!
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, 420, 540)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(
      image,
      ((420 - w * scale) * x) / 100,
      ((540 - h * scale) * y) / 100,
      w * scale,
      h * scale,
    )
  }, [image, w, h, x, y, scale])
  return (
    <dialog
      className="cropDialog"
      ref={dialog}
      aria-labelledby="cropTitle"
      onCancel={() => close()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <small>35 × 45 mm</small>
      <h2 id="cropTitle">Frame your photo</h2>
      <canvas ref={canvas} width={420} height={540} aria-label="Cropped photo preview" />
      <label>
        Zoom · {zoom}%
        <input
          type="range"
          min={100}
          max={300}
          value={zoom}
          onChange={(e) => setZoom(+e.target.value)}
        />
      </label>
      <label>
        Horizontal position
        <input
          type="range"
          disabled={w * scale <= 420.01}
          value={x}
          onChange={(e) => setX(+e.target.value)}
        />
      </label>
      <label>
        Vertical position
        <input
          type="range"
          disabled={h * scale <= 540.01}
          value={y}
          onChange={(e) => setY(+e.target.value)}
        />
      </label>
      <div className="row">
        <button onClick={() => close()}>Cancel</button>
        <button
          className="primary"
          onClick={() => close(canvas.current!.toDataURL('image/jpeg', 0.92) as Photo)}
        >
          Use photo
        </button>
      </div>
    </dialog>
  )
}
