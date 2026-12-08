"""Собирает index.html из src/: head.html + {data, теория, домашки, app} + конец."""
import glob, os
here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, 'src')
rd = lambda n: open(os.path.join(src, n), encoding='utf-8').read()
parts = [rd('data.js'), 'const TH={},H={};']
parts += [open(f, encoding='utf-8').read() for f in sorted(glob.glob(os.path.join(src, 'th_*.js')))]
parts += [open(f, encoding='utf-8').read() for f in sorted(glob.glob(os.path.join(src, 'hw_*.js')))]
parts.append(rd('app.js'))
html = rd('head.html') + '{\n' + '\n'.join(parts) + '\n}\n</script>\n</body>\n</html>\n'
open(os.path.join(here, 'index.html'), 'w', encoding='utf-8', newline='\n').write(html)
print('index.html', len(html.encode('utf-8')), 'bytes')
