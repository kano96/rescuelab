// Original vector artwork. Procedural details use fixed, repeatable coordinates.
import { memo, useId } from "react";
function trees(
  count: number,
  start: number,
  span: number,
  base: number,
  slope: number,
  size: number,
  id: string,
) {
  return Array.from({ length: count }, (_, i) => {
    const x = start + (i * span) / count;
    const y = base + (i * slope) / count + 7 * Math.sin(i * 0.21);
    const h = size * (0.26 + 0.74 * Math.pow(Math.cos(i * 13.719), 4));
    return (
      <use
        key={i}
        href={"#" + id + "tree"}
        transform={`translate(${x} ${y}) scale(${h / 100})`}
      />
    );
  });
}
export const Ridge = memo(function Ridge({
  active = false,
  night = false,
}: {
  active?: boolean;
  night?: boolean;
}) {
  const id = useId().replace(/[^a-z0-9]/gi, "");
  const ref = (name: string) => "url(#" + id + name + ")";
  return (
    <svg
      className="ridge"
      viewBox="0 0 960 600"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={id + "sky"} x2="0" y2="1">
          <stop stopColor={night ? "#143252" : "#96d8d9"} />
          <stop offset=".55" stopColor={night ? "#56828c" : "#fff2cf"} />
          <stop offset="1" stopColor="#b6d8bf" />
        </linearGradient>
        <linearGradient id={id + "rock"} x2=".7" y2="1">
          <stop stopColor="#448d87" />
          <stop offset="1" stopColor="#123b46" />
        </linearGradient>
        <linearGradient id={id + "mist"} x2=".15" y2="1">
          <stop stopColor="#397b87" />
          <stop offset="1" stopColor="#acd8c6" />
        </linearGradient>
        <path
          id={id + "tree"}
          d="M0 0L-2 -17 -19 -12 -11 -24 -23 -21 -11 -40 -17 -38 -8 -56 -12 -52 -6 -72 -8 -67 0 -100 7 -70 5 -72 12 -53 8 -56 16 -39 11 -41 20 -21 13 -25 23 -12 2 -17 2 0Z"
        />
        <filter id={id + "grain"}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".68"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <rect width="960" height="600" fill={ref("sky")} />
      <circle cx="526" cy="198" r="105" fill="#fff6ce" opacity=".25" />
      <circle cx="526" cy="198" r="85" fill={night ? "#e7fcff" : "#fff8d7"} />
      <g fill="#fffcee" opacity=".65">
        <path d="M15 172Q98 169 135 151Q185 118 239 155Q274 137 318 160L430 174Z M571 107Q656 103 687 82Q718 68 746 86Q798 47 857 87L952 101Z M373 211Q396 203 435 204L514 217H291Z M662 182Q704 172 743 175L816 185Z" />
      </g>
      <path
        fill="#a2c5bb"
        d="M0 310L127 177 151 191 227 122 282 193 311 180 393 240 470 209 523 259 583 218 626 239 777 139 806 151 859 102 890 127 960 83V600H0Z"
      />
      <path
        fill="#f5f1d8"
        d="M168 174L227 122 282 193 251 174 236 156 225 175 214 152Z M777 139L805 151 859 102 890 127 960 83 923 136 906 132 883 158 855 121 818 171Z"
      />
      <path
        fill={ref("mist")}
        d="M0 383L75 349 148 280 190 272 255 220 282 224 320 186 342 194 405 122 433 169 457 183 510 255 543 246 599 301 650 272 738 239 795 198 824 209 886 147 960 200V590H0Z"
      />
      <path
        fill="#478893"
        d="M405 122L433 169 457 183 510 255 536 293 481 253 449 223 431 218 453 258 415 225 383 276 397 213 380 222Z M886 147L960 200V300L927 246 890 212 873 217Z"
      />
      <path
        fill="#fff8dd"
        d="M281 226L320 186 342 194 405 122 433 169 457 183 495 234 447 197 436 204 420 167 410 181 405 132 379 191 370 185 352 224 345 212 302 259 321 206Z M789 205L824 209 886 147 925 175 891 164 873 198 877 170 819 238 824 220Z"
      />
      <path
        fill="#d6e5d3"
        d="M405 132L383 212 363 233 375 202 352 224 379 191Z M318 217L291 274 231 309Z M452 210L481 251 457 230Z"
      />
      <path
        fill="#42898d"
        d="M0 278L101 219 200 285 226 281 325 331 357 326 431 356 544 391 704 347 960 268V600H0Z"
      />
      <path
        fill="#74aba3"
        d="M0 432L169 403 378 377 415 382 607 303 655 312 723 266 800 281 960 232V600H0Z"
      />
      <path
        fill="#b0d5c1"
        d="M0 401L320 392 491 408 573 397 483 419 347 439 582 452 412 478 0 500Z"
      />
      <path fill="#32767a" d="M0 326Q128 312 263 410L437 464 700 535H0Z" />
      <g fill="#245e65">{trees(76, 0, 390, 347, 117, 58, id)}</g>
      <path
        fill={ref("rock")}
        d="M0 533L297 502 393 475 440 447 483 439 540 405 573 402 617 359 673 349 748 357 812 338 873 348 960 312V600H0Z"
      />
      <path
        fill="#ecb774"
        d="M504 431L540 405 573 402 617 359 673 349 748 357 812 338 867 349 745 369 637 369 575 416Z"
      />
      <path
        fill="#1e5056"
        d="M644 377L708 368 680 413 651 421 622 466 635 409 611 409Z M598 410L569 475 536 483 520 504 538 439Z"
      />
      <g fill="#15535a">{trees(40, 773, 220, 356, -35, 103, id)}</g>
      <g
        transform="translate(694 110)"
        fill="none"
        stroke="#193c46"
        strokeLinejoin="round"
      >
        <path d="M-35 247L0 19 35 247M0 19V-16" strokeWidth="5" />
        <path
          d="M-34 245L26 196H-26L34 245 M-26 196L20 150H-20L26 196M-20 150L13 113H-13L20 150M-13 113L9 80H-9L13 113M0 21V247"
          strokeWidth="3"
        />
        <path
          d="M-35 247L-35 255M35 247V255M-18 95H18M-27 144H27M-33 190H33"
          strokeWidth="6"
        />
        <path d="M-17 93V50M17 93V50M-8 73H8" strokeWidth="4" />
        <path
          stroke="#f17a43"
          strokeWidth="7"
          d="M-17 48V78M17 48V78M-14 115H14"
        />
        <path
          fill="#fff3d6"
          d="M-39 119Q-41 151 -11 155L-39 119Z"
          strokeWidth="3"
        />
        <circle
          cy="-16"
          r="8"
          fill={active ? "#41ffb6" : "#ff6b39"}
          stroke="#fff6d9"
          strokeWidth="3"
        />
        <g
          stroke={active ? "#42ffc8" : night ? "#ffab79" : "#137880"}
          strokeWidth="3.5"
          strokeLinecap="round"
        >
          {[22, 36, 50].map((r) => (
            <path
              key={r}
              opacity={active ? 1 : 0.85 - r / 130}
              d={`M${-r * 0.77} ${-16 - r * 0.64} q${-r * 0.46} ${r * 0.64} 0 ${r * 1.28} M${r * 0.77} ${-16 - r * 0.64} q${r * 0.46} ${r * 0.64} 0 ${r * 1.28}`}
            />
          ))}
        </g>
      </g>
      <g transform="translate(751 313)">
        <path fill="#fff1bc" d="M0 43V14L23 -4 48 14V43Z" />
        <path fill="#ba5733" d="M48 13H92V43H48Z" />
        <path fill="#f76b32" d="M-6 16L21 -8H69L98 16H45L21 -3 0 16Z" />
        <path
          fill="#183e44"
          d="M17 43V22H29V43M54 20H66V30H54ZM75 20H87V30H75ZM67 -4V-18H74V1Z"
        />
      </g>
      <path
        fill="#d59b64"
        d="M766 363Q695 380 786 402Q869 431 697 482L647 477Q839 428 766 410Q670 381 766 363Z"
      />
      <g fill="#143f49">
        {trees(53, 0, 540, 539, -23, 96, id)}
        {trees(52, 570, 430, 532, -112, 135, id)}
      </g>
      <path fill="#143f49" d="M0 504L300 488 575 536 703 477 960 368V600H0Z" />
      <g fill="#092e3b">
        {trees(38, 696, 277, 582, -100, 242, id)}
        {trees(30, 0, 424, 572, 6, 130, id)}
      </g>
      <path fill="#092e3b" d="M0 533L412 599 683 560 960 464V600H0Z" />
      <g fill="none" stroke="#294e54" strokeWidth="2.6" strokeLinecap="round">
        <path d="M515 106q10 -2 15 6q3 -8 13 -11 M478 88q7 -1 11 5q3 -7 10 -8 M552 75q6 0 10 5q2 -7 10 -8" />
      </g>
      <rect
        width="100%"
        height="100%"
        opacity=".115"
        filter={ref("grain")}
        style={{ mixBlendMode: "multiply" }}
      />
    </svg>
  );
});
