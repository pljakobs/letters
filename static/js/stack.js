(function () {
  var stack = document.getElementById('stack');
  if (!stack) return;

  var sheets = Array.prototype.slice.call(stack.querySelectorAll('.sheet'));
  var hint = document.getElementById('hint');

  // deterministic per-sheet tilt so the stack looks hand-placed
  sheets.forEach(function (s, i) {
    var rot = (((i * 37) % 5) - 2) * 0.5; // -1.0 .. 1.0 deg
    s.style.setProperty('--rot', rot + 'deg');
  });

  var order = sheets.slice(); // order[0] is the top sheet

  function render() {
    order.forEach(function (s, pos) {
      s.style.setProperty('--i', pos);
      s.classList.toggle('top', pos === 0);
    });
  }

  stack.addEventListener('click', function (e) {
    var sheet = e.target.closest('.sheet');
    if (!sheet) return;

    var pos = order.indexOf(sheet);
    if (pos === -1) return;

    if (pos === 0) {
      // top letter: open it (unless a link inside was clicked)
      if (e.target.closest('a')) return;
      var link = sheet.querySelector('h2 a');
      if (link) window.location.href = link.href;
      return;
    }

    // a link inside a buried letter navigates directly
    if (e.target.closest('a')) return;

    // otherwise pull the letter to the top of the stack
    order.splice(pos, 1);
    order.unshift(sheet);
    render();

    if (hint) hint.classList.add('hidden');
  });
})();