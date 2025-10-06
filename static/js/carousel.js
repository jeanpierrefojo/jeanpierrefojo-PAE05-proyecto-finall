(function(){
    try{
        const carousel = document.querySelector('.carousel');
        if(!carousel) return;
        const track = carousel.querySelector('.carousel-track');
        if(!track) return;

        const cloneUntil = ()=>{
            let total = 0;
            const children = Array.from(track.children);
            const containerWidth = carousel.clientWidth || carousel.getBoundingClientRect().width;
            children.forEach(c=> total += c.getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap || 0));
            let i = 0;
            while(total < containerWidth * 2){
                const node = children[i % children.length].cloneNode(true);
                track.appendChild(node);
                total += node.getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap || 0);
                i++;
                if(i>100) break;
            }
        };

        const waitImages = ()=>{
            const imgs = Array.from(track.querySelectorAll('img'));
            if(imgs.length === 0) return Promise.resolve();
            return Promise.all(imgs.map(img=>new Promise(res=>{
                if(img.complete && img.naturalWidth) return res();
                img.addEventListener('load', res, {once:true});
                img.addEventListener('error', res, {once:true});
            })));
        };

        let x = 0;
        const speed = 18;
        let rafId;

        const step = (time, last)=>{
            if(!last) last = time;
            const dt = (time - last) / 1000;
            x += speed * dt;
            const firstChild = track.children[0];
            if(firstChild){
                const firstWidth = firstChild.getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap || 0);
                if(x >= firstWidth){
                    x -= firstWidth;
                    track.appendChild(firstChild);
                }
            }
            track.style.transform = `translate3d(${-x}px,0,0)`;
            rafId = requestAnimationFrame((t)=>step(t,time));
        };

        waitImages().then(()=>{
            cloneUntil();
            if(rafId) cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(step);
            let keyboardInteraction = false;
            const onKeyDown = ()=>{ keyboardInteraction = true; window.removeEventListener('keydown', onKeyDown); };
            window.addEventListener('keydown', onKeyDown, {once:true});

            carousel.addEventListener('focusin', ()=>{
                if(!keyboardInteraction) return;
                if(rafId){ cancelAnimationFrame(rafId); rafId = null; }
            });
            carousel.addEventListener('focusout', ()=>{
                keyboardInteraction = false;
                window.addEventListener('keydown', onKeyDown, {once:true});
                if(!rafId) rafId = requestAnimationFrame(step);
            });
            window.addEventListener('resize', ()=>{ if(rafId) cancelAnimationFrame(rafId); x=0; cloneUntil(); rafId = requestAnimationFrame(step); });
        }).catch(()=>{});
    }catch(e){console.warn(e)}
})();
