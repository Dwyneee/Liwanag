// ===== Choose an app, then show its QR code =====

const $ = id => document.getElementById(id);
const show = one => { $('one').hidden = !one; $('list').hidden = one; };

$('back').onclick = () => show(false);

// to add another app, add its name and picture here
[['GCash', '/gcash.png'], ['Maya', '/maya.png'], ['GoTyme', '/gotyme.png']].forEach(([name, file]) => {
  const row = document.createElement('button');
  row.className = 'row';
  row.hidden = true;
  row.innerHTML = `<span>${name}</span><span aria-hidden="true">→</span>`;
  row.onclick = () => {
    $('qr').src = file;
    $('qr').alt = name + ' QR code';
    $('save').href = file;
    $('save').download = 'liwanag-' + file.slice(1);
    $('save').textContent = 'Save ' + name + ' QR';
    show(true);
  };
  $('list').append(row);
  const test = new Image();
  test.onload = () => row.hidden = false;
  test.src = file;
});
