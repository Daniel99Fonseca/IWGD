import { useEffect, useState } from "react";

// Moeda a rodar: troca de imagem (frames em pixel art) com setInterval
const FRAMES = [
    "/img/logo/moeda-1.png",
    "/img/logo/moeda-2.png",
    "/img/logo/moeda-3.png",
    "/img/logo/moeda-4.png",
];

function Logo() {

    const [frame, setFrame] = useState(0);

    useEffect(() => {
        const intervalo = setInterval(() => {
            setFrame(anterior => (anterior + 1) % FRAMES.length);
        }, 180);
        return () => {
            clearInterval(intervalo);
        };
    }, []);

    return (
        <span className="logo">
            <img src={FRAMES[frame]} width="34" height="34" alt="Moeda"/>
            <span className="logo-texto">INSERT<span className="logo-coin">COIN</span></span>
        </span>
    );
}

export default Logo;
