from pathlib import Path
import re
p=Path('public')
es=(p/'contacto.html').read_text()
pairs={
 'Sobre mí y contacto':'About me and contact',
 'Conoce a Francesc Vidal Martínez, creador de BusinessCalc. Perfil profesional, propósito del proyecto y contacto directo.':'Meet Francesc Vidal Martínez, creator of BusinessCalc. Professional background, project purpose and direct contact.',
 'aria-label="Idiomas"':'aria-label="Languages"',
 '← Volver a BusinessCalc':'← Back to BusinessCalc',
 'Sobre mí · BusinessCalc':'About me · BusinessCalc',
 'Creador y responsable del proyecto':'Creator and manager of the project',
 'Sobre mí':'About me',
 'Tengo formación universitaria en Economía y Negocios Internacionales y experiencia profesional en finanzas, análisis de datos y áreas de negocio de empresas multinacionales. Actualmente desarrollo proyectos digitales propios que acercan herramientas prácticas de análisis y planificación a cualquier persona.':'My university background is in Economics and International Business. I have professional experience in finance, data analysis and business departments at multinational companies. I now develop independent digital projects that make practical analysis and planning tools accessible to everyone.',
 'Mi objetivo con BusinessCalc es facilitar el análisis de márgenes, rentabilidad, costes y planificación financiera de pequeños negocios. Quiero que las decisiones cotidianas se apoyen en cálculos comprensibles, no en cifras opacas.':'My goal with BusinessCalc is to make margin, profitability, cost and financial planning analysis easier for small businesses. I want everyday decisions to be supported by understandable calculations rather than opaque figures.',
 'Cómo trabajo':'How I work',
 'Priorizo herramientas accesibles, fórmulas explicadas, supuestos editables y fuentes identificables cuando corresponde. Los resultados son orientativos; si detectas una discrepancia, puedes ayudarme a mejorar el proyecto.':'I prioritise accessible tools, explained formulas, editable assumptions and identifiable sources where appropriate. Results are estimates; if you find a discrepancy, you can help me improve the project.',
 'Ponte en contacto conmigo':'Get in touch',
 'Si tienes preguntas, ideas de nuevas herramientas, propuestas de colaboración o correcciones, puedes escribirme directamente. Indica qué página o herramienta utilizas y, si procede, un ejemplo sin información personal o confidencial.':'If you have questions, ideas for new tools, collaboration proposals or corrections, you can contact me directly. Mention the page or tool you are using and, if relevant, an example without personal or confidential information.',
 'Correo electrónico':'Email address',
 'Escribir un correo':'Write an email',
 'Correo copiado':'Email address copied',
 'Copiar correo':'Copy email address',
 'Sugerencias y nuevas funcionalidades':'Suggestions and new features',
 'Errores de cálculo o traducción':'Calculation or translation errors',
 'Colaboraciones y consultas sobre el proyecto':'Collaborations and project enquiries',
 'Privacidad y preguntas editoriales':'Privacy and editorial questions',
 'El botón de correo abre tu aplicación habitual solo si lo pulsas. También puedes copiar la dirección. No hay formulario ni envío automático.':'The email button opens your usual email application only when clicked. You can also copy the address. No form or automatic sending.',
 '>Inicio<':'>Home<','Privacidad y cookies':'Privacy and cookies','Aviso legal':'Legal notice',
}
for k,v in sorted(pairs.items(),key=lambda x:-len(x[0])):es=es.replace(k,v)
es=es.replace('<html lang="es">','<html lang="en">').replace('rel="canonical" href="https://businesscalc-e1j.pages.dev/contacto"','rel="canonical" href="https://businesscalc-e1j.pages.dev/en/contact"').replace('lang="es" aria-current="page"','lang="es"').replace('lang="en">English','lang="en" aria-current="page">English').replace('href="/"','href="/en"').replace('href="/privacidad"','href="/en/privacy"').replace('href="/aviso-legal"','href="/en/legal"')
(p/'en/contact.html').write_text(es)
# Existing English translations are preserved. Reuse the Spanish legal page's
# stylesheet and outer structure without changing the Spanish policy or terms.
for en,es in [('legal','aviso-legal'),('privacy','privacidad')]:
 file=p/f'en/{en}.html';s=file.read_text()
 css=re.search(r'<style>[\s\S]*?</style>',(p/f'{es}.html').read_text()).group()
 s=s.replace('<link rel="stylesheet" href="/en/style.css">',css)
 content=re.search(r'<article class="card">([\s\S]*?)</article>',s).group(1)
 footer='<footer><a href="/en">Home</a> · <a href="/en/contact">About me and contact</a> · <a href="/en/privacy">Privacy and cookies</a> · <a href="/en/legal">Legal notice</a></footer>'
 s=re.sub(r'<body\b[^>]*>[\s\S]*?</body>',lambda m:f'<body><main><p><a href="/{es}" lang="es" hreflang="es">Español</a></p><a href="/en">← Back to BusinessCalc</a>{content}{footer}</main></body>',s)
 file.write_text(s)
