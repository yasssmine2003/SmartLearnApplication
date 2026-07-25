import pathlib
p = pathlib.Path('c:/Users/bouch/Desktop/SmartKids/frontend/src/pages/AITutor.jsx')
content = p.read_text(encoding='utf-8')
# Replace the literal > with JSX expression {'>'}
old = 'className="w-11 h-11 rounded-full bg-ocean text-white flex items-center justify-center">>'
new = 'className="w-11 h-11 rounded-full bg-ocean text-white flex items-center justify-center">{">"}'
content = content.replace(old, new)
p.write_text(content, encoding='utf-8')
print(f'Fixed. Size: {len(content)} bytes')
