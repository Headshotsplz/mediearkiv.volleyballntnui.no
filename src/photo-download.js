(() => {
  let generation = 0;
  let objectUrl;
  window.setPhotoDownload = (photo, language) => {
    const button = document.getElementById('download');
    const status = document.getElementById('download-status');
    const current = ++generation;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = null;
    status.textContent = '';
    const en = language === 'en';
    const original = photo.original;
    const file = original || photo;
    const convert = !original && /\.webp$/i.test(file.filename);
    const png = /\.png\.webp$/i.test(file.filename);
    const type = png ? 'image/png' : 'image/jpeg';
    const name = convert
      ? file.filename.replace(/(?:\.(?:jpe?g|png|avif|gif))?\.webp$/i, png ? '.png' : '.jpg')
      : file.filename;
    const label = original ? (en ? 'Download original' : 'Last ned original')
      : (en ? 'Download largest web version' : 'Last ned største nettversjon');
    button.textContent = label + ' (' + name.split('.').pop().toUpperCase() + ')';
    button.hidden = false;
    button.download = name;
    button.href = convert ? '#download' : file.src;
    button.onclick = null;
    if (!convert) return;

    let busy = false;
    button.onclick = async event => {
      event.preventDefault();
      if (busy) return;
      busy = true;
      status.textContent = en ? 'Preparing image…' : 'Klargjør bildet …';
      try {
        // Always decode the full web asset, independent of thumbnail and screen size.
        const response = await fetch(file.src);
        if (!response.ok) throw Error('Image unavailable');
        const bitmap = await createImageBitmap(await response.blob());
        const canvas = document.createElement('canvas');
        try {
          if (generation !== current) return;
          canvas.width = bitmap.width;
          canvas.height = bitmap.height;
          canvas.getContext('2d').drawImage(bitmap, 0, 0);
        } finally {
          bitmap.close();
        }
        const blob = await new Promise(resolve => canvas.toBlob(resolve, type, 1));
        if (generation !== current) return;
        if (!blob || blob.type !== type) throw Error('Conversion failed');
        objectUrl = URL.createObjectURL(blob);
        button.href = objectUrl;
        button.onclick = null;
        status.textContent = '';
        button.click();
      } catch {
        if (generation === current) status.textContent = en
          ? 'Could not prepare the image. Try again.'
          : 'Kunne ikke klargjøre bildet. Prøv igjen.';
      } finally {
        busy = false;
      }
    };
  };
})();
