// works out the soundtrack off to the side, so the page stays smooth
importScripts('burn.js','film.js','sound.js');const b=Snd.film();postMessage({l:b.l,r:b.r},[b.l.buffer,b.r.buffer]);
