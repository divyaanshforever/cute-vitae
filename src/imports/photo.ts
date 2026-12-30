// Decode locally. Only the final cropped canvas is serialized into the draft.
export async function readPhoto(file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024)
    throw new Error('Choose a JPG, PNG or WebP image up to 10 MB.')
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    if (
      !image.naturalWidth ||
      !image.naturalHeight ||
      image.naturalWidth * image.naturalHeight > 50000000
    )
      throw new Error()
    return image
  } catch {
    throw new Error('Could not open this photo. Try a smaller JPG, PNG or WebP image.')
  } finally {
    URL.revokeObjectURL(url)
  }
}
