import type { SkPath } from '@shopify/react-native-skia';
import {
  bird,
  bowl,
  circle,
  cloud,
  drop,
  ellipse,
  fluffy,
  fromSvg,
  heart,
  line,
  mirrorSvg,
  oval,
  petalAt,
  place,
  polygon,
  ring,
  roundRect,
  shinyEye,
  sparkle,
  star,
} from './shapes';
import { MORE_PAGES } from './morePages';

/**
 * fill – a blank area the child taps to colour.
 * ink  – a solid black shape (eyes, pupils, small dots). Not tappable.
 * line – an open outline drawn as a stroke only (smiles, whiskers). Not tappable.
 */
export type RegionKind = 'fill' | 'ink' | 'line';

export type Region = {
  id: string;
  path: SkPath;
  kind: RegionKind;
  /** starting fill colour for `fill` regions ('#FFFFFF' = blank) */
  initial: string;
};

export type ColoringPage = {
  id: string;
  title: string;
  emoji: string;
  /** builds the region list – called lazily and cached (see `regionsFor`) */
  build: () => Region[];
};

const regionCache = new Map<string, Region[]>();

/** Region list for a page. Built once on first use, then cached. */
export function regionsFor(page: ColoringPage): Region[] {
  let regions = regionCache.get(page.id);
  if (!regions) {
    regions = page.build();
    regionCache.set(page.id, regions);
  }
  return regions;
}

const W = '#FFFFFF';
const K = '#111111';

const F = (id: string, path: SkPath, initial: string = W): Region => ({
  id,
  path,
  kind: 'fill',
  initial,
});
const I = (id: string, path: SkPath): Region => ({ id, path, kind: 'ink', initial: K });
const L = (id: string, path: SkPath): Region => ({ id, path, kind: 'line', initial: K });

/** Closed outline / open strokes straight from SVG path data. */
const shape = (id: string, d: string): Region => F(id, fromSvg(d));
const lines = (id: string, d: string): Region => L(id, fromSvg(d));

/** Left-hand part plus its mirror image across the middle of the page. */
const both = (id: string, d: string): Region[] => [shape(`${id}L`, d), shape(`${id}R`, mirrorSvg(d))];
const bothLines = (id: string, d: string): Region => lines(id, `${d} ${mirrorSvg(d)}`);
const twin = (id: string, x: number, make: (x: number) => SkPath): Region[] => [
  F(`${id}L`, make(x)),
  F(`${id}R`, make(1000 - x)),
];

/** Pair of shiny eyes, `gap` either side of `cx`. */
const eyes = (cx: number, cy: number, gap: number, r: number): Region[] => [
  I('eyeL', shinyEye(cx - gap, cy, r)),
  I('eyeR', shinyEye(cx + gap, cy, r)),
];

const smile = (cx: number, cy: number, w: number, id = 'smile'): Region =>
  lines(id, `M ${cx - w} ${cy} Q ${cx} ${cy + w * 1.1} ${cx + w} ${cy}`);

/** Little animal nose with a "w" mouth below. */
const snout = (cx: number, cy: number, s: number): Region[] => [
  I('nose', fromSvg(`M ${cx - s} ${cy - s * 0.5} Q ${cx} ${cy - s} ${cx + s} ${cy - s * 0.5} Q ${cx + s * 0.7} ${cy + s * 0.6} ${cx} ${cy + s * 0.7} Q ${cx - s * 0.7} ${cy + s * 0.6} ${cx - s} ${cy - s * 0.5} Z`)),
  lines('mouth', `M ${cx - s * 2} ${cy + s * 1.4} Q ${cx - s} ${cy + s * 2.7} ${cx} ${cy + s * 1.5} L ${cx} ${cy + s * 0.7} M ${cx} ${cy + s * 1.5} Q ${cx + s} ${cy + s * 2.7} ${cx + s * 2} ${cy + s * 1.4}`),
];

/** Sitting animal body seen from the front; draw the head on top of it afterwards. */
const sitting = (): Region[] => [
  shape('body', 'M 390 540 C 310 640 290 880 400 900 L 600 900 C 710 880 690 640 610 540 Z'),
  F('belly', ellipse(500, 750, 98, 118)),
  ...both('arm', 'M 345 645 C 312 690 292 750 335 772 C 385 790 422 730 412 670 C 406 625 370 615 345 645 Z'),
  ...twin('foot', 385, (x) => ellipse(x, 890, 78, 44)),
  bothLines('toes', 'M 362 868 L 362 892 M 398 866 L 398 890'),
];

const arcBand = (cx: number, cy: number, ro: number, ri: number): SkPath =>
  fromSvg(
    `M ${cx - ro} ${cy} A ${ro} ${ro} 0 0 1 ${cx + ro} ${cy} ` +
      `L ${cx + ri} ${cy} A ${ri} ${ri} 0 0 0 ${cx - ri} ${cy} Z`,
  );

// ── 1. Sun ────────────────────────────────────────────────────────────────────
function sun(): Region[] {
  return [
    F('rays', fromSvg('M 500 90 Q 530 90 550 196 Q 585 210 610 225 Q 700 160 720 181 Q 741 202 675 289 Q 693 318 703 350 Q 810 371 810 400 Q 810 430 703 450 Q 692 484 675 512 Q 741 599 720 620 Q 699 641 610 575 Q 581 593 550 603 Q 530 710 500 710 Q 470 710 450 603 Q 417 592 390 575 Q 301 641 280 620 Q 259 599 325 512 Q 307 483 297 450 Q 190 430 190 400 Q 190 370 297 350 Q 307 317 325 289 Q 259 202 280 181 Q 301 160 390 225 Q 418 208 450 196 Q 470 90 500 90 Z')),
    F('face', circle(500, 400, 205)),
    I('eyeL', ellipse(435, 375, 17, 25)),
    I('eyeR', ellipse(565, 375, 17, 25)),
    L('smile', fromSvg('M 450 445 Q 500 500 550 445')),
    L('cheekL', fromSvg('M 390 425 Q 404 435 418 425')),
    L('cheekR', fromSvg('M 582 425 Q 596 435 610 425')),
    F('cloudL', fromSvg('M 95 815 Q 80 785 112 770 Q 119 730 157 737 Q 181 700 217 728 Q 247 724 257 754 Q 294 755 297 785 Q 299 815 267 815 Z')),
    F('cloudR', fromSvg('M 703 815 Q 688 785 720 770 Q 727 730 765 737 Q 789 700 825 728 Q 855 724 865 754 Q 902 755 905 785 Q 907 815 875 815 Z')),
  ];
}

// ── 2. Flower ─────────────────────────────────────────────────────────────────
function flower(): Region[] {
  return [
    L('stem', fromSvg('M 477 574 Q 480 690 470 844 M 523 574 Q 520 690 530 844')),
    F('leafL', fromSvg('M 474 730 Q 350 729 290 626 Q 420 605 477 701 Z')),
    F('leafR', fromSvg('M 525 765 Q 650 755 710 647 Q 585 627 523 735 Z')),
    L('leafVeinL', fromSvg('M 327 643 Q 400 657 465 718')),
    L('leafVeinR', fromSvg('M 673 664 Q 600 680 535 752')),
    F('petals', fromSvg('M 500 210 C 435 109 335 164 358 260 C 247 224 202 328 302 377 C 204 433 254 533 359 494 C 338 596 439 638 500 545 C 561 638 662 596 641 494 C 746 533 796 433 698 377 C 798 328 753 224 642 260 C 665 164 565 109 500 210 Z')),
    L('petalLines', fromSvg('M 500 210 L 500 277 M 358 260 L 429 306 M 302 377 L 400 377 M 359 494 L 429 448 M 500 545 L 500 477 M 641 494 L 571 448 M 698 377 L 600 377 M 642 260 L 571 306')),
    F('center', circle(500, 377, 100)),
    I('eyeL', ellipse(468, 365, 9, 13)),
    I('eyeR', ellipse(532, 365, 9, 13)),
    L('smile', fromSvg('M 470 405 Q 500 430 530 405')),
    L('ground', fromSvg('M 210 860 Q 500 832 790 860')),
    L('grass', fromSvg('M 300 852 Q 292 828 276 819 M 300 852 Q 304 830 317 819 M 700 852 Q 692 828 676 819 M 700 852 Q 704 830 717 819')),
  ];
}

// ── 3. House ──────────────────────────────────────────────────────────────────
function house(): Region[] {
  return [
    F('chimney', fromSvg('M 655 280 L 655 186 Q 655 176 665 176 L 718 176 Q 728 176 728 186 L 728 344 Z')),
    F('wall', fromSvg('M 220 450 L 500 224 L 780 450 L 780 820 Q 780 835 765 835 L 235 835 Q 220 835 220 820 Z')),
    F('roof', fromSvg('M 185 430 L 480 190 Q 500 174 520 190 L 815 430 Q 835 451 812 462 Q 802 467 790 457 L 500 225 L 210 457 Q 198 467 188 462 Q 165 451 185 430 Z')),
    F('door', fromSvg('M 427 835 L 427 669 Q 427 601 500 601 Q 573 601 573 669 L 573 835 Z')),
    I('knob', circle(548, 732, 9)),
    F('winL', roundRect(275, 500, 112, 112, 14)),
    F('winR', roundRect(613, 500, 112, 112, 14)),
    L('panes', fromSvg('M 331 500 L 331 612 M 275 556 L 387 556 M 669 500 L 669 612 M 613 556 L 725 556')),
    F('attic', circle(500, 396, 48)),
    L('atticPanes', fromSvg('M 500 348 L 500 444 M 452 396 L 548 396')),
    L('ground', fromSvg('M 130 836 L 870 836 M 427 875 Q 500 856 573 875 M 390 920 Q 500 890 610 920')),
    F('cloudL', fromSvg('M 74 245 Q 70 224 94 218 Q 100 191 125 198 Q 142 175 164 195 Q 188 191 194 215 Q 217 217 217 237 Q 217 249 202 249 L 88 249 Q 77 249 74 245 Z')),
    F('cloudR', fromSvg('M 783 245 Q 779 224 803 218 Q 809 191 834 198 Q 851 175 873 195 Q 897 191 903 215 Q 926 217 926 237 Q 926 249 911 249 L 797 249 Q 786 249 783 245 Z')),
  ];
}

// ── 4. Fish ───────────────────────────────────────────────────────────────────
function fish(): Region[] {
  return [
    F('tail', fromSvg('M 735 450 Q 800 346 880 345 Q 847 450 880 555 Q 800 554 735 450 Z')),
    L('finTop', fromSvg('M 410 274 Q 440 202 535 202 Q 590 202 630 319')),
    L('finBottom', fromSvg('M 410 626 Q 440 698 535 698 Q 590 698 630 581')),
    F('body', fromSvg('M 130 450 C 185 305 343 263 495 275 C 612 283 687 348 735 450 C 687 552 612 617 495 625 C 343 637 185 595 130 450 Z')),
    F('eye', circle(260, 407, 37)),
    I('pupil', circle(250, 408, 15)),
    L('mouth', fromSvg('M 139 475 Q 179 494 205 470')),
    L('gill', fromSvg('M 350 361 Q 395 450 350 539')),
    F('sideFin', fromSvg('M 417 450 Q 490 388 530 425 Q 512 497 445 510 Q 425 489 417 450 Z')),
    L('scales', fromSvg('M 520 315 Q 545 340 520 365 M 585 337 Q 610 362 585 387 M 548 378 Q 573 403 548 428 M 607 410 Q 632 435 607 460 M 557 477 Q 582 502 557 527 M 608 490 Q 633 515 608 540 M 520 540 Q 545 565 520 590')),
    F('bubble1', circle(173, 303, 25)),
    F('bubble2', circle(226, 238, 17)),
    F('bubble3', circle(260, 190, 10)),
    L('water', fromSvg('M 135 802 Q 190 775 245 802 T 355 802 M 650 780 Q 705 753 760 780 T 870 780')),
    L('seaweed', fromSvg('M 460 900 Q 440 860 460 820 Q 480 780 460 735 M 500 900 Q 480 860 500 820 Q 520 780 500 735 M 540 900 Q 520 860 540 820 Q 560 780 540 735')),
  ];
}

// ── 5. Butterfly ──────────────────────────────────────────────────────────────
function butterfly(): Region[] {
  return [
    L('wingL', fromSvg('M 466 430 C 410 282 287 203 207 251 C 120 303 177 447 278 500 C 193 521 183 626 245 672 C 315 723 424 647 466 548')),
    L('wingR', fromSvg('M 534 430 C 590 282 713 203 793 251 C 880 303 823 447 722 500 C 807 521 817 626 755 672 C 685 723 576 647 534 548')),
    L('wingLines', fromSvg('M 278 500 Q 369 487 466 478 M 722 500 Q 631 487 534 478')),
    F('spotUL', fromSvg('M 245 320 Q 292 284 349 349 Q 371 376 354 407 Q 290 396 245 320 Z')),
    F('spotUR', fromSvg('M 755 320 Q 708 284 651 349 Q 629 376 646 407 Q 710 396 755 320 Z')),
    F('spotLL', ellipse(320, 578, 43, 30)),
    F('spotLR', ellipse(680, 578, 43, 30)),
    L('antL', fromSvg('M 482 387 Q 455 326 420 311')),
    L('antR', fromSvg('M 518 387 Q 545 326 580 311')),
    I('antTipL', circle(414, 308, 9)),
    I('antTipR', circle(586, 308, 9)),
    F('body', fromSvg('M 500 380 Q 466 380 466 430 L 466 568 Q 466 628 500 628 Q 534 628 534 568 L 534 430 Q 534 380 500 380 Z')),
    I('eyeL', circle(487, 429, 5)),
    I('eyeR', circle(513, 429, 5)),
    L('smile', fromSvg('M 488 451 Q 500 462 512 451')),
    L('bodyBands', fromSvg('M 467 495 Q 500 505 533 495 M 467 535 Q 500 545 533 535')),
    L('flight', fromSvg('M 245 770 Q 345 825 445 770 M 555 770 Q 655 825 755 770')),
    F('sparkleL', fromSvg('M 155 150 Q 160 185 190 190 Q 160 195 155 230 Q 150 195 120 190 Q 150 185 155 150 Z')),
    F('sparkleR', fromSvg('M 845 150 Q 850 185 880 190 Q 850 195 845 230 Q 840 195 810 190 Q 840 185 845 150 Z')),
  ];
}

// ── 6. Car ────────────────────────────────────────────────────────────────────
function car(): Region[] {
  return [
    F('body', fromSvg('M 122 595 Q 122 515 202 497 L 296 478 L 370 359 Q 389 329 432 329 L 585 329 Q 625 329 650 363 L 728 470 L 804 487 Q 875 502 875 573 L 875 638 Q 875 672 844 672 L 777 672 A 73 73 0 0 0 631 672 L 365 672 A 73 73 0 0 0 219 672 L 154 672 Q 122 672 122 640 Z')),
    F('windowL', fromSvg('M 331 470 L 393 379 Q 403 365 425 365 L 478 365 L 478 470 Z')),
    F('windowR', fromSvg('M 512 365 L 578 365 Q 597 365 609 382 L 674 470 L 512 470 Z')),
    F('wheelL', circle(292, 672, 73)),
    F('wheelR', circle(704, 672, 73)),
    F('hubL', circle(292, 672, 29)),
    F('hubR', circle(704, 672, 29)),
    F('light', fromSvg('M 831 526 Q 858 536 862 568 L 829 568 Q 811 568 811 547 Q 811 526 831 526 Z')),
    F('tailLight', roundRect(141, 532, 29, 42, 9)),
    L('door', fromSvg('M 495 480 L 495 672 M 535 516 L 575 516')),
    L('road', fromSvg('M 115 782 L 885 782 M 180 822 L 315 822 M 434 822 L 566 822 M 685 822 L 820 822')),
    F('cloudL', fromSvg('M 150 250 Q 145 225 172 218 Q 180 189 208 197 Q 226 172 252 195 Q 280 191 287 217 Q 312 219 312 241 Q 312 253 296 253 L 165 253 Q 153 253 150 250 Z')),
    F('cloudR', fromSvg('M 688 250 Q 683 225 710 218 Q 718 189 746 197 Q 764 172 790 195 Q 818 191 825 217 Q 850 219 850 241 Q 850 253 834 253 L 703 253 Q 691 253 688 250 Z')),
  ];
}

// ── 7. Princess ───────────────────────────────────────────────────────────────
function princess(): Region[] {
  return [
    shape('hairBack', 'M 500 140 C 330 140 300 300 310 430 C 315 520 270 560 300 610 C 370 630 420 590 430 540 L 570 540 C 580 590 630 630 700 610 C 730 560 685 520 690 430 C 700 300 670 140 500 140 Z'),
    ...both('arm', 'M 405 520 C 340 580 320 650 345 700 C 365 725 398 705 390 672 C 385 635 405 600 440 565 Z'),
    shape('skirt', 'M 440 590 C 400 690 270 790 220 880 Q 360 940 500 920 Q 640 940 780 880 C 730 790 600 690 560 590 Z'),
    bothLines('folds', 'M 470 602 C 455 700 420 770 395 840'),
    lines('hem', 'M 252 838 Q 300 890 350 858 Q 400 905 450 868 Q 500 915 550 868 Q 600 905 650 858 Q 700 890 748 838'),
    F('neck', roundRect(472, 450, 56, 70, 10)),
    shape('bodice', 'M 440 500 Q 500 540 560 500 Q 572 550 560 600 L 440 600 Q 428 550 440 500 Z'),
    ...twin('sleeve', 418, (x) => circle(x, 525, 42)),
    F('belt', roundRect(430, 585, 140, 28, 14)),
    F('beltGem', heart(500, 598, 20)),
    F('head', ellipse(500, 345, 128, 132)),
    shape('fringe', 'M 370 365 C 355 240 430 195 500 195 C 570 195 645 240 630 365 C 600 340 570 300 555 262 C 520 315 430 345 370 365 Z'),
    shape('crown', 'M 412 215 L 395 110 L 455 158 L 500 85 L 545 158 L 605 110 L 588 215 Q 500 185 412 215 Z'),
    F('jewel', circle(500, 165, 15)),
    ...eyes(500, 372, 52, 17),
    smile(500, 415, 28),
    F('sparkleL', sparkle(170, 300, 42)),
    F('sparkleR', sparkle(830, 300, 42)),
  ];
}

// ── 8. Crown ──────────────────────────────────────────────────────────────────
function crown(): Region[] {
  return [
    shape('top', 'M 190 640 L 130 330 L 330 500 L 500 220 L 670 500 L 870 330 L 810 640 Q 500 720 190 640 Z'),
    shape('band', 'M 190 625 Q 500 705 810 625 L 800 765 Q 500 845 200 765 Z'),
    ...twin('ball', 130, (x) => circle(x, 310, 42)),
    F('ballMid', circle(500, 195, 48)),
    F('gemHeart', heart(500, 540, 62)),
    ...twin('gemDrop', 280, (x) => drop(x, 560, 28, 42)),
    F('bandMid', circle(500, 760, 36)),
    ...twin('bandA', 380, (x) => circle(x, 750, 24)),
    ...twin('bandB', 270, (x) => circle(x, 728, 30)),
    ...twin('sparkle', 270, (x) => sparkle(x, 205, 48)),
  ];
}

// ── 9. Castle ─────────────────────────────────────────────────────────────────
function castle(): Region[] {
  return [
    ...twin('cloud', 105, (x) => cloud(x, 330, 130)),
    F('keep', roundRect(400, 310, 200, 300, 6)),
    shape('keepRoof', 'M 375 315 L 500 110 L 625 315 Z'),
    shape('flagMid', 'M 500 110 L 500 45 L 575 72 L 500 98 Z'),
    shape('keepWin', 'M 465 430 L 465 385 A 35 35 0 0 1 535 385 L 535 430 Z'),
    ...both('tower', 'M 170 860 L 170 380 L 330 380 L 330 860 Z'),
    ...both('towerRoof', 'M 140 390 L 250 190 L 360 390 Z'),
    ...both('flag', 'M 250 190 L 250 125 L 180 150 L 250 178 Z'),
    shape('wall', 'M 320 860 L 320 480 L 370 480 L 370 520 L 420 520 L 420 480 L 475 480 L 475 520 L 525 520 L 525 480 L 580 480 L 580 520 L 630 520 L 630 480 L 680 480 L 680 860 Z'),
    ...both('towerWin', 'M 220 540 L 220 485 A 30 30 0 0 1 280 485 L 280 540 Z'),
    shape('gate', 'M 410 860 L 410 710 A 90 90 0 0 1 590 710 L 590 860 Z'),
    lines('gateBars', 'M 455 634 L 455 860 M 500 620 L 500 860 M 545 634 L 545 860 M 410 720 L 590 720 M 410 790 L 590 790'),
    bothLines('bricks', 'M 190 620 L 235 620 M 260 660 L 305 660 M 195 740 L 240 740 M 265 790 L 310 790 M 345 580 L 385 580 M 345 700 L 375 700'),
    lines('ground', 'M 80 862 L 920 862 M 400 900 Q 500 880 600 900 M 360 935 Q 500 905 640 935'),
  ];
}

// ── 10. Cat ───────────────────────────────────────────────────────────────────
function cat(): Region[] {
  return [
    shape('tail', 'M 640 840 C 780 860 820 760 785 665 C 775 625 830 610 848 650 C 905 790 830 925 640 900 Z'),
    ...sitting(),
    ...both('ear', 'M 290 330 L 280 130 Q 285 108 308 120 L 460 210 Z'),
    ...both('earIn', 'M 322 250 L 316 170 L 385 212 Z'),
    F('head', ellipse(500, 370, 240, 200)),
    lines('stripes', 'M 500 180 L 500 245 M 445 190 L 452 235 M 555 190 L 548 235'),
    ...eyes(500, 365, 105, 30),
    ...snout(500, 432, 20),
    bothLines('whiskers', 'M 330 425 L 225 405 M 330 450 L 220 455 M 335 475 L 235 505'),
    shape('collar', 'M 385 556 Q 500 610 615 556 L 618 588 Q 500 645 382 588 Z'),
    F('bell', circle(500, 632, 28)),
  ];
}

// ── 11. Dog ───────────────────────────────────────────────────────────────────
function dog(): Region[] {
  return [
    shape('tail', 'M 650 830 C 740 820 780 740 770 680 C 800 660 840 690 835 740 C 825 850 750 890 650 890 Z'),
    ...sitting(),
    F('head', ellipse(500, 365, 225, 205)),
    shape('patch', 'M 560 172 C 660 185 725 270 724 360 C 700 440 600 470 565 390 C 540 320 530 240 560 172 Z'),
    ...both('ear', 'M 370 180 C 260 150 190 240 185 370 C 180 480 210 540 260 525 C 320 500 320 340 370 180 Z'),
    shape('tongue', 'M 468 478 L 532 478 L 532 520 A 32 32 0 0 1 468 520 Z'),
    F('muzzle', ellipse(500, 440, 105, 72)),
    ...eyes(500, 335, 92, 27),
    ...snout(500, 412, 28),
    shape('collar', 'M 390 556 Q 500 600 610 556 L 616 592 Q 500 640 384 592 Z'),
    F('tag', star(500, 650, 38, 18)),
    shape('bone', 'M 130 850 C 90 830 90 790 130 795 C 135 760 180 770 172 805 L 232 850 C 262 830 290 865 262 885 C 275 920 230 930 220 895 L 158 850 C 150 860 140 860 130 850 Z'),
  ];
}

// ── 12. Rabbit ────────────────────────────────────────────────────────────────
function rabbit(): Region[] {
  return [
    ...sitting(),
    ...both('ear', 'M 400 300 C 320 210 310 60 370 50 C 440 45 490 150 480 290 Z'),
    ...both('earIn', 'M 410 230 C 365 175 355 105 380 98 C 415 100 445 165 445 230 Z'),
    F('head', ellipse(500, 395, 205, 175)),
    ...eyes(500, 385, 90, 27),
    ...snout(500, 445, 18),
    bothLines('whiskers', 'M 355 440 L 265 425 M 355 465 L 265 475'),
    shape('carrotTop', 'M 470 640 C 420 610 430 580 460 600 C 460 555 500 560 500 595 C 510 555 550 565 540 605 C 575 590 580 625 530 645 Z'),
    shape('carrot', 'M 440 650 Q 500 620 560 650 C 565 730 530 810 500 850 C 470 810 435 730 440 650 Z'),
    lines('carrotLines', 'M 447 700 L 480 700 M 552 725 L 522 725 M 466 765 L 495 765'),
    ...twin('paw', 425, (x) => oval(x, 715, 40, 30, x < 500 ? 15 : -15)),
  ];
}

// ── 13. Teddy bear ────────────────────────────────────────────────────────────
function bear(): Region[] {
  return [
    ...sitting(),
    ...twin('ear', 320, (x) => circle(x, 210, 78)),
    ...twin('earIn', 320, (x) => circle(x, 210, 42)),
    F('head', ellipse(500, 365, 235, 205)),
    F('muzzle', ellipse(500, 440, 95, 75)),
    ...eyes(500, 345, 98, 26),
    ...snout(500, 415, 25),
    F('heart', heart(500, 725, 90)),
    ...twin('paw', 405, (x) => circle(x, 735, 38)),
    ...both('bow', 'M 500 585 C 450 530 400 550 405 590 C 400 630 450 645 500 595 Z'),
    F('bowKnot', circle(500, 590, 24)),
  ];
}

// ── 14. Duck ──────────────────────────────────────────────────────────────────
function duck(): Region[] {
  return [
    shape('body', 'M 130 480 C 200 560 330 560 440 530 C 520 505 540 470 515 420 C 470 300 540 190 650 190 C 770 190 830 290 800 390 C 785 440 760 460 770 510 C 800 640 740 800 500 800 C 270 800 130 680 130 480 Z'),
    shape('wing', 'M 300 610 C 400 560 560 570 620 620 C 600 720 450 760 375 715 C 395 700 370 690 340 675 C 360 655 320 640 300 610 Z'),
    lines('feathers', 'M 440 640 Q 500 670 560 640 M 420 685 Q 470 710 520 685'),
    shape('bill', 'M 795 310 C 850 290 905 315 918 345 C 910 390 850 405 788 385 Q 778 345 795 310 Z'),
    lines('billLine', 'M 790 352 Q 850 362 915 346'),
    I('eye', shinyEye(700, 300, 24)),
    lines('tuft', 'M 640 190 Q 630 140 590 130 M 660 190 Q 665 145 640 115'),
    lines('water', 'M 70 810 Q 125 780 180 810 T 290 810 T 400 810 T 510 810 T 620 810 T 730 810 T 840 810 T 930 805 M 200 880 Q 250 855 300 880 T 400 880 M 580 880 Q 630 855 680 880 T 780 880'),
    F('sunSmall', circle(210, 210, 75)),
    lines('sunRays', 'M 210 110 L 210 75 M 210 310 L 210 345 M 110 210 L 75 210 M 310 210 L 345 210 M 139 139 L 114 114 M 281 281 L 306 306 M 281 139 L 306 114 M 139 281 L 114 306'),
  ];
}

// ── 15. Owl ───────────────────────────────────────────────────────────────────
function owl(): Region[] {
  return [
    shape('branch', 'M 90 830 C 300 800 700 860 910 815 L 915 865 C 700 910 300 850 88 885 Z'),
    ...both('tuft', 'M 280 340 C 240 250 240 170 260 115 C 320 170 380 180 440 180 Z'),
    shape('body', 'M 500 160 C 300 160 250 330 250 530 C 250 740 350 840 500 840 C 650 840 750 740 750 530 C 750 330 700 160 500 160 Z'),
    F('belly', ellipse(500, 670, 155, 158)),
    lines('feathers', 'M 410 620 Q 440 655 470 620 Q 500 655 530 620 Q 560 655 590 620 M 440 685 Q 470 720 500 685 Q 530 720 560 685 M 470 750 Q 500 785 530 750'),
    ...both('wing', 'M 258 450 C 180 560 195 720 290 780 C 350 700 340 550 258 450 Z'),
    ...twin('disc', 400, (x) => circle(x, 380, 108)),
    ...twin('iris', 405, (x) => circle(x, 380, 68)),
    ...eyes(500, 380, 92, 38),
    shape('beak', 'M 465 445 Q 500 425 535 445 L 500 515 Z'),
    ...twin('toeA', 415, (x) => ellipse(x, 838, 20, 32)),
    ...twin('toeB', 452, (x) => ellipse(x, 842, 20, 32)),
    shape('leafL', 'M 130 825 C 80 780 90 710 130 680 C 175 720 175 790 130 825 Z'),
    shape('leafR', 'M 860 815 C 820 760 840 700 890 680 C 920 730 910 790 860 815 Z'),
    F('moonStarL', star(140, 230, 42, 19)),
    F('moonStarR', star(860, 230, 42, 19)),
  ];
}

// ── 16. Bee ───────────────────────────────────────────────────────────────────
function bee(): Region[] {
  return [
    shape('stinger', 'M 215 525 L 125 565 L 215 600 Z'),
    shape('wingBack', 'M 510 400 C 490 270 560 130 650 165 C 730 210 660 340 570 410 Z'),
    shape('wingFront', 'M 450 405 C 330 350 270 190 370 150 C 480 120 530 270 500 400 Z'),
    F('body', ellipse(470, 560, 270, 190)),
    lines('stripes', 'M 480 370 Q 420 560 480 750 M 400 377 Q 340 560 400 743 M 330 397 Q 270 560 330 723 M 265 438 Q 220 560 265 682'),
    lines('antennae', 'M 660 390 Q 650 300 700 270 M 740 385 Q 760 300 815 290'),
    I('antTipL', circle(708, 266, 15)),
    I('antTipR', circle(824, 288, 15)),
    F('head', circle(705, 530, 155)),
    ...eyes(720, 515, 58, 21),
    smile(720, 565, 34),
    F('cheekL', ellipse(632, 575, 20, 13)),
    F('cheekR', ellipse(808, 575, 20, 13)),
    lines('trail', 'M 90 700 Q 60 760 110 790 M 140 805 Q 190 815 220 780'),
    F('blossom', fluffy(800, 850, 48, 48, 6)),
    F('blossomMid', circle(800, 850, 24)),
    F('blossom2', fluffy(440, 880, 36, 36, 6)),
    F('blossom2Mid', circle(440, 880, 18)),
  ];
}

// ── 17. Ladybug ───────────────────────────────────────────────────────────────
function ladybug(): Region[] {
  return [
    bothLines('legs', 'M 260 450 Q 180 440 145 380 M 225 580 Q 150 580 95 620 M 260 700 Q 190 740 165 820'),
    bothLines('antennae', 'M 440 200 Q 420 120 355 105'),
    I('antTipL', circle(350, 103, 16)),
    I('antTipR', circle(650, 103, 16)),
    F('head', ellipse(500, 300, 175, 140)),
    F('shell', circle(500, 600, 280)),
    lines('split', 'M 500 320 Q 490 500 500 880'),
    ...twin('spotA', 370, (x) => circle(x, 480, 48)),
    ...twin('spotB', 310, (x) => circle(x, 620, 42)),
    ...twin('spotC', 405, (x) => circle(x, 710, 50)),
    ...eyes(500, 245, 62, 21),
    smile(500, 278, 24),
  ];
}

// ── 18. Snail ─────────────────────────────────────────────────────────────────
function snail(): Region[] {
  return [
    lines('stalks', 'M 200 430 Q 190 330 155 290 M 275 420 Q 285 320 315 280'),
    F('eyeBallL', circle(150, 270, 34)),
    F('eyeBallR', circle(322, 262, 34)),
    I('eyeL', shinyEye(150, 270, 17)),
    I('eyeR', shinyEye(322, 262, 17)),
    shape('body', 'M 905 800 C 810 790 780 700 700 690 L 420 690 C 340 690 350 580 350 490 C 350 380 150 370 145 490 C 142 580 180 640 175 720 C 170 790 220 815 280 815 L 885 815 Q 920 812 905 800 Z'),
    F('shell', circle(590, 480, 245)),
    lines('spiral', 'M 835 480 A 205 205 0 0 1 425 480 A 165 165 0 0 1 755 480 A 130 130 0 0 1 495 480 A 90 90 0 0 1 675 480 A 50 50 0 0 1 575 480'),
    smile(230, 530, 38),
    F('cheek', ellipse(300, 525, 20, 14)),
    lines('ground', 'M 80 850 L 920 850 M 160 850 Q 150 820 130 812 M 160 850 Q 168 822 190 815 M 780 850 Q 770 820 750 812 M 780 850 Q 788 822 810 815'),
  ];
}

// ── 19. Turtle ────────────────────────────────────────────────────────────────
function turtle(): Region[] {
  return [
    shape('tail', 'M 200 640 C 150 640 110 670 85 715 C 130 730 180 720 215 700 Z'),
    ...twin('leg', 330, (x) => roundRect(x - 65, 630, 130, 170, 50)),
    shape('head', 'M 740 640 C 770 590 760 520 770 460 C 790 360 935 370 945 475 C 950 560 900 590 885 640 C 865 710 790 725 740 700 Z'),
    shape('shell', 'M 180 630 C 180 380 320 240 490 240 C 660 240 800 380 800 630 Q 490 690 180 630 Z'),
    shape('plate', 'M 415 370 L 565 370 L 625 480 L 560 585 L 420 585 L 355 480 Z'),
    lines('plateLines', 'M 415 370 L 370 270 M 565 370 L 610 270 M 625 480 L 775 480 M 355 480 L 205 480 M 420 585 L 405 655 M 560 585 L 575 655'),
    shape('rim', 'M 165 610 Q 490 685 815 610 Q 850 655 815 685 Q 490 750 165 685 Q 130 655 165 610 Z'),
    I('eye', shinyEye(868, 460, 20)),
    lines('smile', 'M 880 525 Q 915 530 930 505'),
    lines('ground', 'M 80 802 L 920 802'),
    bothLines('toes', 'M 300 798 L 300 775 M 340 798 L 340 775'),
    F('flower', fluffy(150, 860, 34, 34, 6)),
    F('flowerMid', circle(150, 860, 17)),
    F('cloud', cloud(800, 220, 190)),
  ];
}

// ── 20. Whale ─────────────────────────────────────────────────────────────────
function whale(): Region[] {
  return [
    shape('flukes', 'M 850 440 C 780 425 725 370 725 290 C 790 280 840 305 858 350 C 870 300 920 265 975 275 C 980 355 935 430 850 440 Z'),
    shape('body', 'M 80 560 C 80 390 230 300 410 300 C 600 300 680 430 750 500 C 800 540 825 480 828 415 L 885 412 C 925 600 830 780 640 785 L 330 790 C 170 790 80 700 80 560 Z'),
    lines('belly', 'M 84 610 C 230 700 440 640 590 787'),
    lines('grooves', 'M 150 672 Q 220 735 330 785 M 260 685 Q 340 725 425 782 M 380 680 Q 455 720 512 782'),
    shape('fin', 'M 420 600 C 440 700 530 760 610 730 C 620 650 560 590 470 570 Z'),
    I('eye', shinyEye(265, 520, 26)),
    lines('smile', 'M 120 585 Q 175 625 230 595'),
    F('cheek', ellipse(320, 575, 26, 16)),
    shape('spout', 'M 375 285 C 385 220 340 215 320 245 C 280 235 290 170 340 170 C 345 110 435 110 440 170 C 490 170 500 235 460 245 C 440 215 395 220 405 285 Z'),
    lines('waves', 'M 60 860 Q 115 830 170 860 T 280 860 T 390 860 T 500 860 T 610 860 T 720 860 T 830 860 T 940 860 M 200 920 Q 250 895 300 920 T 400 920 M 600 920 Q 650 895 700 920 T 800 920'),
  ];
}

// ── 21. Star ──────────────────────────────────────────────────────────────────
function starPage(): Region[] {
  return [
    F('outer', star(500, 500, 390, 165, 5)),
    F('inner', star(500, 500, 205, 90, 5)),
    I('eyeL', circle(455, 470, 15)),
    I('eyeR', circle(545, 470, 15)),
    L('smile', fromSvg('M 450 520 Q 500 560 550 520')),
  ];
}

// ── 22. Rainbow ───────────────────────────────────────────────────────────────
function rainbow(): Region[] {
  const bands = [440, 382, 324, 266, 208];
  return [
    F('sun', circle(500, 640, 92)),
    ...eyes(500, 605, 30, 11),
    smile(500, 628, 18),
    ...bands.map((r, i) => F(`band${i}`, arcBand(500, 720, r, r - 58))),
    ...twin('cloud', 215, (x) => cloud(x, 800, 320)),
    ...twin('drop', 150, (x) => drop(x, 870, 20, 32)),
    ...twin('drop2', 250, (x) => drop(x, 890, 20, 32)),
    ...twin('star', 140, (x) => star(x, 200, 45, 20)),
  ];
}

// ── 23. Tree ──────────────────────────────────────────────────────────────────
function tree(): Region[] {
  return [
    shape('trunk', 'M 440 520 C 450 660 440 780 380 860 L 620 860 C 560 780 550 660 560 520 Z'),
    shape('crown', 'M 260 590 C 150 590 110 470 190 410 C 140 300 250 210 330 240 C 360 110 560 80 640 200 C 760 170 850 280 800 390 C 890 460 840 590 730 590 C 680 660 560 660 500 610 C 430 660 310 660 260 590 Z'),
    lines('crownLines', 'M 330 240 Q 350 260 355 290 M 640 200 Q 610 220 605 250 M 190 410 Q 225 400 255 415 M 800 390 Q 765 385 740 405'),
    ...([[330, 390], [500, 260], [660, 340], [440, 500], [610, 510], [740, 480], [280, 510]] as const).flatMap(([x, y], i) => [
      F(`apple${i}`, circle(x, y, 36)),
      lines(`stem${i}`, `M ${x} ${y - 32} Q ${x + 4} ${y - 50} ${x + 16} ${y - 54}`),
    ]),
    lines('bark', 'M 480 690 Q 485 750 465 800 M 525 680 Q 520 740 540 810'),
    lines('ground', 'M 100 862 Q 500 850 900 862 M 220 858 Q 215 825 195 815 M 220 858 Q 228 828 248 820 M 760 858 Q 755 825 735 815 M 760 858 Q 768 828 788 820'),
    F('fallen', circle(690, 830, 32)),
  ];
}

// ── 24. Mushroom ──────────────────────────────────────────────────────────────
function mushroom(): Region[] {
  return [
    shape('stem', 'M 390 540 C 400 660 340 770 350 830 Q 360 870 420 870 L 580 870 Q 640 870 650 830 C 660 770 600 660 610 540 Z'),
    shape('gills', 'M 190 540 Q 500 480 810 540 Q 660 620 500 620 Q 340 620 190 540 Z'),
    shape('cap', 'M 130 520 C 120 270 300 130 500 130 C 700 130 880 270 870 520 Q 860 570 800 555 Q 500 490 200 555 Q 140 570 130 520 Z'),
    F('spotMid', ellipse(500, 270, 85, 70)),
    ...twin('spotA', 290, (x) => ellipse(x, 360, 58, 65)),
    ...twin('spotB', 410, (x) => circle(x, 440, 34)),
    ...twin('spotC', 195, (x) => ellipse(x, 480, 28, 36)),
    ...eyes(500, 710, 58, 20),
    smile(500, 745, 28),
    shape('babyStem', 'M 755 790 L 750 870 L 830 870 L 825 790 Z'),
    shape('babyCap', 'M 700 800 C 700 700 880 700 880 800 Q 790 775 700 800 Z'),
    lines('ground', 'M 120 872 L 900 872 M 220 870 Q 215 830 190 815 M 220 870 Q 222 825 245 805 M 220 870 Q 240 840 268 836'),
  ];
}

// ── 25. Ice cream ─────────────────────────────────────────────────────────────
function iceCream(): Region[] {
  return [
    shape('cone', 'M 330 520 L 500 930 L 670 520 Z'),
    lines('waffle', 'M 366 607 L 560 785 M 330 520 L 610 665 M 450 520 L 646 578 M 634 607 L 440 785 M 670 520 L 390 665 M 550 520 L 354 578'),
    F('scoopL', circle(385, 430, 135)),
    F('scoopR', circle(615, 430, 135)),
    F('scoopTop', circle(500, 270, 145)),
    shape('drip', 'M 270 505 Q 300 580 345 535 Q 375 610 425 540 Q 460 620 500 545 Q 540 620 575 540 Q 625 610 655 535 Q 700 580 730 505 Q 500 460 270 505 Z'),
    ...eyes(500, 285, 50, 18),
    smile(500, 318, 26),
    F('cherry', circle(500, 125, 42)),
    lines('cherryStem', 'M 500 85 Q 510 45 560 40'),
    lines('sprinkles', 'M 330 380 L 350 400 M 300 440 L 325 432 M 370 450 L 392 462 M 610 440 L 630 455 M 660 400 L 685 390 M 690 450 L 705 470'),
    F('sparkleL', sparkle(170, 250, 45)),
    F('sparkleR', sparkle(830, 250, 45)),
  ];
}

// ── 26. Cupcake ───────────────────────────────────────────────────────────────
function cupcake(): Region[] {
  return [
    shape('cup', 'M 260 580 L 330 890 Q 500 920 670 890 L 740 580 Z'),
    lines('pleats', 'M 345 600 L 395 900 M 430 600 L 455 906 M 570 600 L 545 906 M 655 600 L 605 900'),
    shape('icing1', 'M 250 620 C 160 610 170 470 270 480 L 730 480 C 830 470 840 610 750 620 Q 700 660 650 620 Q 600 665 550 622 Q 500 665 450 622 Q 400 665 350 620 Q 300 660 250 620 Z'),
    shape('icing2', 'M 300 490 C 220 480 240 350 330 360 L 670 360 C 760 350 780 480 700 490 Q 500 530 300 490 Z'),
    shape('icing3', 'M 370 370 C 320 340 370 270 430 250 C 470 235 490 200 480 165 C 560 180 590 230 580 260 C 640 280 670 340 630 370 Q 500 400 370 370 Z'),
    F('cherry', circle(510, 145, 48)),
    lines('cherryStem', 'M 510 100 Q 520 60 570 50'),
    lines('sprinkles', 'M 340 420 L 365 435 M 450 440 L 478 432 M 560 420 L 580 442 M 650 440 L 672 425 M 270 550 L 298 560 M 390 545 L 412 562 M 520 560 L 548 548 M 640 545 L 665 560 M 440 320 L 465 330 M 550 310 L 572 325'),
    F('heartL', heart(150, 330, 40)),
    F('heartR', heart(850, 330, 40)),
  ];
}

// ── 27. Balloon ───────────────────────────────────────────────────────────────
function balloon(): Region[] {
  return [
    lines('strings', 'M 290 520 Q 330 680 490 780 M 710 520 Q 670 680 510 780 M 500 600 Q 490 690 500 780 M 500 820 Q 540 870 500 910 Q 470 940 490 965'),
    F('balloonL', ellipse(290, 340, 145, 175)),
    F('balloonR', ellipse(710, 340, 145, 175)),
    shape('knotL', 'M 290 512 L 268 545 L 312 545 Z'),
    shape('knotR', 'M 710 512 L 688 545 L 732 545 Z'),
    F('balloonMid', ellipse(500, 370, 175, 212)),
    shape('knotMid', 'M 500 580 L 472 618 L 528 618 Z'),
    ...eyes(500, 370, 62, 22),
    smile(500, 415, 32),
    lines('shine', 'M 200 280 Q 215 230 255 210 M 800 280 Q 785 230 745 210 M 390 270 Q 410 215 455 200'),
    ...both('bow', 'M 500 795 C 440 740 390 760 395 800 C 390 840 440 855 500 805 Z'),
    F('bowKnot', circle(500, 800, 22)),
    ...twin('cloud', 150, (x) => cloud(x, 720, 180)),
  ];
}

// ── 28. Sailboat ──────────────────────────────────────────────────────────────
function boat(): Region[] {
  return [
    F('sun', circle(170, 190, 75)),
    F('cloud', cloud(810, 230, 210)),
    F('mast', roundRect(488, 120, 24, 520, 8)),
    shape('flag', 'M 512 125 L 610 160 L 512 195 Z'),
    shape('sailL', 'M 475 170 C 380 300 260 440 180 570 Q 330 600 475 570 Z'),
    shape('sailR', 'M 525 230 C 640 320 740 440 780 570 Q 650 600 525 570 Z'),
    lines('sailLines', 'M 390 295 Q 435 305 475 300 M 285 440 Q 380 455 475 440 M 645 325 Q 585 340 525 330 M 725 455 Q 625 470 525 455'),
    shape('hull', 'M 140 640 Q 500 670 860 640 C 840 740 780 820 700 830 L 300 830 C 220 820 160 740 140 640 Z'),
    lines('hullLine', 'M 165 705 Q 500 735 835 705'),
    ...twin('port', 360, (x) => circle(x, 775, 30)),
    F('portMid', circle(500, 780, 30)),
    lines('waves', 'M 60 850 Q 115 815 170 850 T 280 850 T 390 850 T 500 850 T 610 850 T 720 850 T 830 850 T 940 850 M 160 915 Q 210 885 260 915 T 360 915 M 620 915 Q 670 885 720 915 T 820 915'),
    L('gull', bird(340, 190, 35)),
  ];
}

// ── 29. Rocket ────────────────────────────────────────────────────────────────
function rocket(): Region[] {
  return [
    F('flameOuter', polygon([[410, 660], [500, 900], [590, 660]])),
    F('flameInner', polygon([[450, 660], [500, 800], [550, 660]])),
    F('finL', polygon([[380, 500], [270, 690], [380, 630]])),
    F('finR', polygon([[620, 500], [730, 690], [620, 630]])),
    F('body', fromSvg('M 500 110 Q 622 260 622 610 L 378 610 Q 378 260 500 110 Z')),
    F('base', roundRect(378, 605, 244, 60, 12)),
    F('window', circle(500, 350, 72)),
    F('star1', star(200, 260, 34, 15, 5)),
    F('star2', star(810, 340, 30, 13, 5)),
    F('star3', star(760, 150, 26, 11, 5)),
  ];
}

// ── 30. Heart ─────────────────────────────────────────────────────────────────
function heartPage(): Region[] {
  return [
    F('outer', heart(500, 470, 300)),
    F('inner', heart(500, 455, 175)),
    F('mini1', heart(210, 260, 70)),
    F('mini2', heart(800, 300, 60)),
    F('mini3', heart(760, 720, 55)),
  ];
}

// ── 31. Elephant ──────────────────────────────────────────────────────────────
function elephant(): Region[] {
  return [
    shape('tail', 'M 660 800 C 740 800 770 750 765 700 L 800 700 C 810 780 760 845 665 840 Z'),
    ...sitting(),
    ...both('ear', 'M 340 260 C 230 120 60 170 65 350 C 70 520 210 600 340 480 Z'),
    ...both('earIn', 'M 310 300 C 230 200 125 240 130 350 C 135 460 230 510 310 440 Z'),
    shape('head', 'M 430 540 C 340 520 292 440 298 360 C 308 230 400 180 500 180 C 600 180 692 230 702 360 C 708 440 660 520 570 540 C 575 650 570 740 500 775 C 440 800 395 750 425 712 C 458 685 440 620 430 540 Z'),
    ...eyes(500, 365, 100, 27),
    lines('wrinkles', 'M 450 560 Q 500 580 552 560 M 455 610 Q 505 630 556 610 M 456 660 Q 505 685 550 662'),
    ...twin('cheek', 370, (x) => ellipse(x, 440, 26, 17)),
    lines('tuft', 'M 500 180 Q 495 140 460 130 M 505 180 Q 515 135 545 130'),
  ];
}

// ── 32. Lion ──────────────────────────────────────────────────────────────────
function lion(): Region[] {
  return [
    lines('tail', 'M 660 850 C 780 860 810 760 780 690 M 660 875 C 805 885 835 760 800 685'),
    shape('tailTuft', 'M 770 700 C 730 640 760 580 790 560 C 830 590 860 640 815 700 Z'),
    ...sitting(),
    F('mane', fluffy(500, 370, 245, 235, 14)),
    ...twin('ear', 350, (x) => circle(x, 225, 55)),
    ...twin('earIn', 350, (x) => circle(x, 225, 28)),
    F('head', ellipse(500, 380, 185, 170)),
    F('muzzle', ellipse(500, 455, 85, 62)),
    ...eyes(500, 360, 80, 24),
    ...snout(500, 435, 22),
    lines('forelock', 'M 470 215 Q 470 255 485 275 M 500 210 L 500 280 M 530 215 Q 530 255 515 275'),
    ...twin('cheek', 375, (x) => ellipse(x, 435, 22, 15)),
  ];
}

// ── 33. Pig ───────────────────────────────────────────────────────────────────
function pig(): Region[] {
  return [
    lines('tail', 'M 655 800 C 720 830 760 790 730 760 C 700 740 690 790 730 800 C 770 805 790 770 800 740'),
    ...sitting(),
    F('head', ellipse(500, 370, 235, 200)),
    ...both('ear', 'M 330 260 C 290 210 270 150 285 120 C 350 120 420 150 445 195 C 440 260 380 290 330 260 Z'),
    ...eyes(500, 350, 105, 27),
    F('snout', ellipse(500, 425, 78, 54)),
    I('nostrilL', ellipse(475, 425, 11, 17)),
    I('nostrilR', ellipse(525, 425, 11, 17)),
    smile(500, 500, 38),
    ...twin('cheek', 335, (x) => ellipse(x, 430, 28, 19)),
    F('flower', fluffy(690, 215, 42, 42, 6)),
    F('flowerMid', circle(690, 215, 20)),
  ];
}

// ── 34. Frog ──────────────────────────────────────────────────────────────────
function frog(): Region[] {
  return [
    shape('pad', 'M 80 850 C 90 770 910 770 920 850 C 920 930 720 950 500 950 C 280 950 80 930 80 850 Z'),
    ...both('leg', 'M 350 600 C 200 570 130 700 190 830 C 230 870 330 860 370 820 Z'),
    shape('body', 'M 350 540 C 280 640 290 820 360 860 L 640 860 C 710 820 720 640 650 540 Z'),
    F('belly', ellipse(500, 720, 115, 125)),
    ...both('hand', 'M 370 660 C 330 740 330 800 345 830 C 300 850 300 885 340 880 C 360 900 390 900 400 880 C 440 880 435 850 405 835 C 400 780 410 740 425 690 Z'),
    ...twin('bump', 335, (x) => circle(x, 235, 98)),
    F('head', ellipse(500, 430, 290, 185)),
    ...twin('eyeBall', 335, (x) => circle(x, 235, 66)),
    ...eyes(500, 238, 165, 36),
    lines('smile', 'M 320 450 Q 500 590 680 450'),
    I('nostrilL', circle(475, 385, 8)),
    I('nostrilR', circle(525, 385, 8)),
    ...twin('cheek', 290, (x) => ellipse(x, 425, 28, 20)),
  ];
}

// ── 35. Penguin ───────────────────────────────────────────────────────────────
function penguin(): Region[] {
  return [
    ...twin('foot', 405, (x) => ellipse(x, 885, 85, 38)),
    ...both('wing', 'M 265 480 C 170 560 140 680 170 740 C 220 760 280 700 300 640 Z'),
    shape('body', 'M 500 110 C 310 110 245 270 240 480 C 220 720 300 880 500 880 C 700 880 780 720 760 480 C 755 270 690 110 500 110 Z'),
    shape('belly', 'M 500 270 C 430 190 300 230 305 370 C 310 420 330 450 340 480 C 270 640 330 830 500 830 C 670 830 730 640 660 480 C 670 450 690 420 695 370 C 700 230 570 190 500 270 Z'),
    ...eyes(500, 350, 88, 27),
    shape('beak', 'M 450 400 Q 500 370 550 400 Q 530 450 500 455 Q 470 450 450 400 Z'),
    lines('beakLine', 'M 456 408 Q 500 425 544 408'),
    ...twin('cheek', 365, (x) => ellipse(x, 415, 25, 17)),
    shape('scarfEnd', 'M 590 520 L 680 530 L 670 700 L 590 690 Z'),
    lines('fringe', 'M 610 660 L 607 692 M 632 662 L 630 694 M 655 664 L 652 697'),
    shape('scarf', 'M 262 470 Q 500 560 738 470 Q 760 510 745 545 Q 500 640 255 545 Q 240 510 262 470 Z'),
  ];
}

// ── 36. Chick ─────────────────────────────────────────────────────────────────
function chick(): Region[] {
  return [
    ...both('wing', 'M 270 470 C 170 440 110 480 100 540 C 160 610 240 610 290 580 Z'),
    shape('body', 'M 500 170 C 330 170 240 310 240 480 C 240 700 340 800 500 800 C 660 800 760 700 760 480 C 760 310 670 170 500 170 Z'),
    lines('tuft', 'M 500 170 Q 490 110 440 100 M 500 170 Q 505 95 500 75 M 500 170 Q 515 110 565 100'),
    ...eyes(500, 370, 100, 28),
    shape('beak', 'M 445 425 Q 500 385 555 425 Q 525 480 500 485 Q 475 480 445 425 Z'),
    lines('beakLine', 'M 450 428 Q 500 448 550 428'),
    ...twin('cheek', 345, (x) => ellipse(x, 450, 28, 19)),
    shape('shell', 'M 205 590 L 290 660 L 360 575 L 430 660 L 500 575 L 570 660 L 640 575 L 710 660 L 795 590 C 810 790 690 920 500 920 C 310 920 190 790 205 590 Z'),
    ...twin('shellSpot', 340, (x) => ellipse(x, 770, 34, 42)),
    F('shellSpotMid', ellipse(500, 800, 38, 46)),
    lines('ground', 'M 130 925 L 870 925'),
  ];
}

// ── 37. Panda ─────────────────────────────────────────────────────────────────
function panda(): Region[] {
  return [
    ...sitting(),
    ...twin('ear', 315, (x) => circle(x, 205, 78)),
    F('head', ellipse(500, 370, 245, 205)),
    F('patchL', oval(390, 370, 78, 58, -45)),
    F('patchR', oval(610, 370, 78, 58, 45)),
    ...eyes(500, 362, 100, 28),
    ...snout(500, 445, 24),
    ...twin('cheek', 335, (x) => ellipse(x, 470, 26, 17)),
    F('bamboo', roundRect(475, 580, 50, 300, 14)),
    lines('bambooRings', 'M 475 660 Q 500 675 525 660 M 475 800 Q 500 815 525 800'),
    shape('leafA', 'M 525 620 C 570 560 640 560 680 590 C 640 640 580 650 525 620 Z'),
    ...twin('paw', 440, (x) => ellipse(x, 730, 48, 36)),
  ];
}

// ── 38. Monkey ────────────────────────────────────────────────────────────────
function monkey(): Region[] {
  return [
    shape('tail', 'M 650 850 C 800 870 870 760 830 660 C 800 590 710 620 730 690 C 740 720 775 710 770 685 C 800 690 790 750 750 750 C 670 750 660 610 760 580 C 850 560 910 660 895 760 C 880 880 770 930 650 900 Z'),
    ...sitting(),
    ...twin('ear', 255, (x) => circle(x, 370, 78)),
    ...twin('earIn', 255, (x) => circle(x, 370, 44)),
    F('head', ellipse(500, 355, 225, 210)),
    shape('face', 'M 500 285 C 440 210 320 240 330 350 C 335 390 350 400 355 420 C 340 510 420 550 500 550 C 580 550 660 510 645 420 C 650 400 665 390 670 350 C 680 240 560 210 500 285 Z'),
    ...eyes(500, 350, 82, 26),
    I('nostrilL', ellipse(484, 425, 7, 10)),
    I('nostrilR', ellipse(516, 425, 7, 10)),
    lines('smile', 'M 415 455 Q 500 540 585 455'),
    lines('tuft', 'M 500 145 Q 470 110 440 125 M 500 145 Q 505 95 480 80 M 500 145 Q 530 105 560 120'),
    shape('banana', 'M 440 690 C 470 780 570 800 640 720 L 655 735 C 610 850 440 850 400 710 Z'),
  ];
}

// ── 39. Cow ───────────────────────────────────────────────────────────────────
function cow(): Region[] {
  return [
    lines('tail', 'M 655 820 C 750 830 790 760 780 690'),
    shape('tailTuft', 'M 765 700 C 740 650 760 610 785 590 C 815 620 825 665 795 700 Z'),
    ...sitting(),
    ...both('horn', 'M 385 215 C 320 200 300 140 320 95 C 350 130 400 140 440 185 Z'),
    ...both('ear', 'M 300 300 C 230 220 150 230 120 280 C 160 350 240 370 310 350 Z'),
    shape('head', 'M 500 175 C 360 175 280 240 285 350 C 290 420 310 470 340 500 L 660 500 C 690 470 710 420 715 350 C 720 240 640 175 500 175 Z'),
    shape('patch', 'M 560 180 C 660 190 712 250 714 340 C 700 420 610 430 580 370 C 560 310 540 240 560 180 Z'),
    ...eyes(500, 340, 110, 27),
    F('muzzle', ellipse(500, 480, 175, 92)),
    I('nostrilL', ellipse(440, 455, 13, 19)),
    I('nostrilR', ellipse(560, 455, 13, 19)),
    smile(500, 505, 50),
    F('bell', fromSvg('M 460 640 Q 460 595 500 595 Q 540 595 540 640 L 555 680 L 445 680 Z')),
    I('bellBall', circle(500, 692, 12)),
  ];
}

// ── 40. Horse ─────────────────────────────────────────────────────────────────
/** Side-view pony facing right, shared by the horse and the unicorn. */
function pony(): Region[] {
  return [
    shape('tail', 'M 270 480 C 160 420 80 520 110 640 C 120 700 90 740 70 760 C 160 790 230 720 230 640 C 230 590 250 560 290 550 Z'),
    lines('tailLines', 'M 245 500 C 170 520 160 600 165 660 Q 160 720 140 745'),
    shape('legBackFar', 'M 350 640 L 345 860 L 425 860 L 430 640 Z'),
    shape('legFrontFar', 'M 580 640 L 585 860 L 665 860 L 660 640 Z'),
    shape('body', 'M 270 540 C 280 440 400 430 500 440 C 560 440 580 380 575 290 C 580 190 680 150 760 190 C 800 220 820 280 870 320 C 920 360 900 430 840 435 C 790 440 750 420 725 440 C 710 520 730 600 690 680 L 690 880 L 600 880 L 595 710 C 530 730 440 730 375 710 L 365 880 L 275 880 L 280 690 C 265 640 262 600 270 540 Z'),
    lines('hooves', 'M 278 835 L 367 835 M 598 835 L 690 835'),
    shape('ear', 'M 655 195 C 640 140 655 100 680 80 C 715 110 725 150 715 190 Z'),
    I('eye', shinyEye(755, 285, 22)),
    I('nostril', ellipse(858, 362, 8, 11)),
    lines('smile', 'M 800 400 Q 830 405 850 392'),
    F('cheek', ellipse(735, 350, 24, 16)),
    lines('ground', 'M 80 882 L 920 882 M 150 880 Q 146 850 128 842 M 150 880 Q 158 852 176 846 M 820 880 Q 816 850 798 842 M 820 880 Q 828 852 846 846'),
  ];
}

function horse(): Region[] {
  return [
    ...pony(),
    shape('mane', 'M 690 160 C 640 130 570 150 555 210 C 510 220 500 270 525 300 C 480 330 490 380 520 395 C 480 420 500 460 530 465 C 590 460 620 420 610 380 C 640 360 640 310 625 290 C 655 270 660 240 650 220 C 680 215 700 190 690 160 Z'),
    shape('blanket', 'M 360 441 L 500 441 L 510 590 Q 430 620 350 590 Z'),
    lines('blanketTrim', 'M 354 555 Q 430 582 507 555'),
    shape('saddle', 'M 355 430 Q 380 455 430 445 Q 480 455 510 415 Q 530 450 500 490 Q 430 520 370 490 Q 345 460 355 430 Z'),
    F('sun', circle(210, 200, 75)),
    F('cloud', cloud(410, 230, 170)),
  ];
}

// ── 41. Octopus ───────────────────────────────────────────────────────────────
function octopus(): Region[] {
  return [
    ...both('armA', 'M 300 560 C 230 640 150 620 130 560 C 110 510 60 530 65 585 C 75 700 220 740 340 650 Z'),
    ...both('armB', 'M 320 600 C 290 720 210 740 170 700 C 130 680 100 720 130 760 C 200 840 350 800 400 660 Z'),
    ...both('armC', 'M 380 620 C 390 740 350 810 290 830 C 250 850 270 900 315 895 C 420 880 480 780 490 640 Z'),
    shape('head', 'M 500 120 C 320 120 220 250 240 410 C 250 500 290 540 290 600 Q 320 670 390 650 Q 450 700 500 660 Q 550 700 610 650 Q 680 670 710 600 C 710 540 750 500 760 410 C 780 250 680 120 500 120 Z'),
    ...eyes(500, 410, 100, 36),
    smile(500, 470, 44),
    ...twin('cheek', 325, (x) => ellipse(x, 480, 30, 20)),
    F('spotA', ellipse(400, 210, 40, 28)),
    F('spotB', ellipse(490, 175, 22, 16)),
    F('spotC', ellipse(350, 275, 20, 24)),
    ...twin('bubble', 130, (x) => circle(x, 330, 34)),
    ...twin('bubbleSmall', 175, (x) => circle(x, 230, 20)),
  ];
}

// ── 42. Crab ──────────────────────────────────────────────────────────────────
function crab(): Region[] {
  return [
    lines('stalks', 'M 420 380 L 405 270 M 580 380 L 595 270'),
    ...both('arm', 'M 270 520 C 180 510 150 440 175 380 L 225 390 C 220 440 250 470 310 470 Z'),
    ...both('claw', 'M 185 400 C 90 380 60 260 130 170 C 145 210 160 240 195 260 C 210 220 230 190 270 170 C 330 270 290 390 185 400 Z'),
    ...both('legA', 'M 260 590 C 180 570 120 600 80 670 C 140 650 200 650 270 660 Z'),
    ...both('legB', 'M 280 660 C 200 670 150 710 130 790 C 180 750 240 730 320 730 Z'),
    ...both('legC', 'M 340 720 C 280 750 250 800 250 870 C 290 820 340 790 410 770 Z'),
    shape('body', 'M 500 370 C 320 370 230 460 230 570 C 230 700 350 780 500 780 C 650 780 770 700 770 570 C 770 460 680 370 500 370 Z'),
    ...twin('eyeBall', 400, (x) => circle(x, 250, 58)),
    ...eyes(500, 250, 98, 30),
    smile(500, 590, 70),
    ...twin('cheek', 340, (x) => ellipse(x, 600, 32, 21)),
    F('spotA', circle(500, 440, 26)),
    ...twin('spotB', 415, (x) => circle(x, 475, 18)),
    lines('sand', 'M 70 910 Q 280 880 500 910 T 930 905'),
  ];
}

// ── 43. Dolphin ───────────────────────────────────────────────────────────────
function dolphin(): Region[] {
  return [
    shape('fluke', 'M 200 730 C 120 730 70 790 70 860 C 130 850 170 850 200 830 C 210 870 250 910 310 920 C 320 850 290 760 200 730 Z'),
    shape('dorsal', 'M 430 290 C 420 210 370 160 300 140 C 300 220 310 290 340 350 Z'),
    shape('body', 'M 185 770 C 190 480 330 260 560 240 C 680 230 760 280 800 340 C 850 350 910 370 930 400 C 925 435 860 445 800 435 C 740 520 560 520 440 570 C 340 620 290 700 255 790 Z'),
    lines('belly', 'M 800 435 C 700 420 520 430 410 510 C 330 570 280 660 240 750'),
    shape('fin', 'M 540 480 C 540 580 500 650 430 680 C 410 600 430 530 480 480 Z'),
    I('eye', shinyEye(715, 340, 22)),
    lines('smile', 'M 800 390 Q 850 405 925 400 M 800 390 Q 780 385 770 370'),
    lines('waves', 'M 380 830 Q 435 800 490 830 T 600 830 T 710 830 T 820 830 T 930 830 M 460 900 Q 510 875 560 900 T 660 900 T 760 900'),
    F('dropA', drop(640, 700, 24, 36)),
    F('dropB', drop(730, 640, 18, 28)),
    F('sun', circle(170, 230, 80)),
    F('ball', circle(850, 180, 85)),
    lines('ballLines', 'M 850 95 Q 800 180 850 265 M 850 95 Q 905 180 850 265'),
  ];
}

// ── 44. Dinosaur ──────────────────────────────────────────────────────────────
function dino(): Region[] {
  return [
    ...([[300, 455, -40], [385, 400, -20], [475, 385, 0], [560, 390, 10], [640, 340, 25], [665, 245, 60]] as const).map(([x, y, d], i) => {
      const a = ((d - 90) * Math.PI) / 180;
      return F(`plate${i}`, petalAt(x - Math.cos(a) * 25, y - Math.sin(a) * 25, a, 115, 85));
    }),
    ...twin('legFar', 390, (x) => roundRect(x - 45, 660, 90, 190, 30)),
    shape('body', 'M 60 760 C 130 740 170 680 200 600 C 240 480 340 410 480 400 C 600 400 650 370 660 290 C 660 180 740 120 830 140 C 920 160 950 230 935 290 C 920 350 850 365 800 360 C 780 500 780 620 720 700 L 720 870 L 610 870 L 605 750 C 540 770 440 770 390 750 L 385 870 L 270 870 L 275 745 C 200 780 120 800 60 760 Z'),
    lines('belly', 'M 725 360 C 720 500 700 620 610 690 C 520 730 400 720 330 690'),
    I('eye', shinyEye(820, 225, 23)),
    I('nostril', circle(910, 235, 7)),
    lines('smile', 'M 830 305 Q 885 315 920 280'),
    F('cheek', ellipse(785, 290, 23, 15)),
    F('spotA', circle(380, 540, 36)),
    F('spotB', circle(480, 500, 26)),
    F('spotC', circle(500, 600, 38)),
    F('spotD', circle(300, 620, 26)),
    lines('toes', 'M 300 870 L 300 840 M 335 870 L 335 840 M 640 870 L 640 840 M 675 870 L 675 840'),
    lines('ground', 'M 70 872 L 930 872'),
    F('cloud', cloud(230, 230, 200)),
  ];
}

// ── 45. Unicorn ───────────────────────────────────────────────────────────────
function unicorn(): Region[] {
  return [
    ...pony(),
    shape('horn', 'M 715 185 L 800 45 L 775 205 Q 745 180 715 185 Z'),
    lines('hornLines', 'M 733 157 L 780 172 M 753 123 L 786 135 M 773 90 L 792 97'),
    shape('mane', 'M 725 170 C 680 120 600 130 575 190 C 520 180 480 230 510 275 C 455 280 440 340 480 370 C 430 390 430 450 475 465 C 470 510 520 530 550 500 C 610 500 630 440 605 410 C 645 390 650 330 620 310 C 660 290 665 250 645 235 C 690 240 730 210 725 170 Z'),
    lines('maneLines', 'M 575 190 Q 605 185 625 205 M 510 275 Q 550 265 580 285 M 480 370 Q 525 355 560 380 M 475 465 Q 505 440 540 455'),
    F('mark', star(340, 565, 48, 22)),
    F('sparkleA', sparkle(200, 200, 55)),
    F('sparkleB', sparkle(350, 310, 38)),
    F('sparkleC', sparkle(890, 180, 42)),
    F('heart', heart(360, 140, 34)),
  ];
}

// ── 46. Snowman ───────────────────────────────────────────────────────────────
function snowman(): Region[] {
  return [
    shape('snow', 'M 70 900 Q 270 820 500 850 Q 730 820 930 900 Z'),
    bothLines('arms', 'M 330 530 L 165 430 M 215 460 L 200 390 M 215 460 L 145 475'),
    F('bottom', circle(500, 720, 180)),
    F('middle', circle(500, 510, 145)),
    F('head', circle(500, 300, 135)),
    shape('hat', 'M 405 205 L 415 70 Q 500 50 585 70 L 595 205 Z'),
    shape('hatBand', 'M 408 165 Q 500 185 592 165 L 596 208 L 404 208 Z'),
    shape('brim', 'M 350 205 Q 500 175 650 205 Q 665 235 640 240 Q 500 215 360 240 Q 335 235 350 205 Z'),
    ...eyes(500, 290, 52, 18),
    shape('carrot', 'M 495 312 L 610 345 Q 540 358 495 350 Q 480 330 495 312 Z'),
    lines('smile', 'M 445 365 Q 500 410 550 370'),
    shape('scarfEnd', 'M 560 430 L 640 440 L 635 590 L 565 580 Z'),
    shape('scarf', 'M 385 390 Q 500 450 615 390 L 625 440 Q 500 500 375 440 Z'),
    F('btnA', circle(490, 540, 18)),
    F('btnB', circle(490, 610, 18)),
    F('btnC', circle(500, 710, 20)),
    lines('flakes', [[160, 200], [830, 180], [910, 320], [130, 640], [840, 670]].map(([x, y]) => `M ${x - 28} ${y} L ${x + 28} ${y} M ${x - 14} ${y - 24} L ${x + 14} ${y + 24} M ${x - 14} ${y + 24} L ${x + 14} ${y - 24}`).join(' ')),
  ];
}

// ── 47. Ghost ─────────────────────────────────────────────────────────────────
function ghost(): Region[] {
  return [
    shape('body', 'M 500 120 C 330 120 260 250 255 410 C 210 420 150 400 125 440 C 110 490 190 540 250 540 C 250 660 240 760 210 860 Q 270 890 315 830 Q 360 920 420 850 Q 460 930 510 850 Q 570 930 610 845 Q 670 910 710 830 Q 750 880 795 850 C 760 760 750 660 750 540 C 810 540 890 490 875 440 C 850 400 790 420 745 410 C 740 250 670 120 500 120 Z'),
    ...eyes(500, 360, 85, 36),
    shape('mouth', 'M 440 440 Q 500 455 560 440 Q 555 520 500 520 Q 445 520 440 440 Z'),
    ...twin('cheek', 340, (x) => ellipse(x, 435, 28, 19)),
    F('moon', circle(170, 200, 80)),
    lines('craters', 'M 140 180 Q 155 165 170 180 M 180 225 Q 195 210 210 225'),
    F('starA', star(820, 180, 48, 22)),
    F('starB', star(880, 310, 30, 14)),
    shape('pumpkin', 'M 830 790 C 770 750 720 800 730 860 C 740 920 800 940 830 920 C 860 940 920 920 930 860 C 940 800 890 750 830 790 Z'),
    lines('pumpkinLines', 'M 830 790 Q 790 850 830 920 M 830 790 Q 870 850 830 920 M 830 785 Q 830 755 855 745'),
  ];
}

// ── 48. Robot ─────────────────────────────────────────────────────────────────
function robot(): Region[] {
  return [
    lines('antenna', 'M 500 170 L 500 105'),
    F('antennaBall', circle(500, 85, 34)),
    ...twin('ear', 285, (x) => roundRect(x - 28, 235, 56, 110, 18)),
    F('neck', roundRect(455, 390, 90, 70, 8)),
    F('head', roundRect(300, 165, 400, 245, 60)),
    F('visor', roundRect(345, 210, 310, 155, 50)),
    ...eyes(500, 275, 80, 30),
    smile(500, 305, 32),
    ...both('arm', 'M 310 500 C 220 500 180 570 185 660 L 250 660 C 250 610 270 580 310 575 Z'),
    ...twin('cuff', 217, (x) => roundRect(x - 48, 650, 96, 42, 12)),
    ...both('hand', 'M 185 692 C 140 730 150 800 190 805 C 185 770 200 755 217 755 C 235 755 250 770 245 805 C 285 800 295 730 250 692 Z'),
    ...twin('leg', 410, (x) => roundRect(x - 42, 770, 84, 90, 8)),
    ...both('foot', 'M 325 910 C 325 840 495 840 495 910 Z'),
    F('body', roundRect(300, 450, 400, 330, 50)),
    F('panel', roundRect(350, 495, 300, 150, 24)),
    F('heart', heart(430, 565, 45)),
    lines('dial', 'M 515 600 A 50 50 0 0 1 615 600 M 565 600 L 590 562'),
    ...[400, 467, 533, 600].map((x, i) => F(`btn${i}`, circle(x, 710, 24))),
  ];
}

// ── 49. Train ─────────────────────────────────────────────────────────────────
function train(): Region[] {
  return [
    F('smokeA', cloud(250, 190, 170)),
    F('smokeB', cloud(430, 120, 120)),
    shape('funnel', 'M 225 440 L 235 300 L 195 235 L 345 235 L 305 300 L 315 440 Z'),
    F('dome', fromSvg('M 365 440 L 365 390 A 45 45 0 0 1 455 390 L 455 440 Z')),
    F('boiler', roundRect(140, 430, 380, 240, 60)),
    lines('bands', 'M 240 432 L 240 668 M 400 432 L 400 668'),
    F('cab', roundRect(480, 300, 190, 380, 16)),
    F('cabRoof', roundRect(455, 265, 240, 50, 24)),
    F('cabWin', roundRect(515, 350, 120, 120, 16)),
    F('face', circle(320, 545, 70)),
    ...eyes(320, 535, 25, 10),
    smile(320, 560, 18),
    F('light', circle(135, 530, 34)),
    shape('chassis', 'M 130 670 L 680 670 L 680 720 L 90 720 Z'),
    F('link', roundRect(675, 680, 60, 24, 10)),
    F('wagon', roundRect(725, 500, 210, 210, 18)),
    F('loadA', circle(785, 470, 46)),
    F('loadB', circle(870, 465, 50)),
    F('wagonTop', roundRect(710, 490, 240, 40, 14)),
    F('wagonHeart', heart(830, 610, 45)),
    ...([[230, 75], [400, 75], [580, 75], [780, 52], [885, 52]] as const).flatMap(([x, r], i) => [
      F(`wheel${i}`, circle(x, 820 - r, r)),
      F(`hub${i}`, circle(x, 820 - r, r * 0.38)),
    ]),
    lines('track', 'M 60 822 L 940 822 M 60 865 L 940 865 M 130 822 L 110 865 M 270 822 L 250 865 M 410 822 L 390 865 M 550 822 L 530 865 M 690 822 L 670 865 M 830 822 L 810 865'),
  ];
}

// ── 50. Airplane ──────────────────────────────────────────────────────────────
function airplane(): Region[] {
  return [
    F('cloudA', cloud(230, 230, 220)),
    F('cloudB', cloud(760, 860, 240)),
    F('cloudC', cloud(180, 800, 180)),
    shape('wingFar', 'M 480 420 L 560 230 Q 580 200 620 210 L 650 220 L 640 420 Z'),
    shape('tail', 'M 160 440 L 100 260 Q 100 235 130 235 L 190 240 L 330 420 Z'),
    shape('body', 'M 150 430 C 330 380 560 370 720 390 C 850 405 930 460 930 520 C 930 590 830 630 700 630 L 420 630 C 280 620 170 560 130 470 Q 125 440 150 430 Z'),
    lines('stripe', 'M 165 530 C 350 590 650 600 926 545'),
    shape('tailWing', 'M 230 470 L 110 540 Q 95 565 130 565 L 190 560 L 330 495 Z'),
    shape('cockpit', 'M 740 393 C 820 405 880 435 905 470 L 780 470 Q 745 465 740 393 Z'),
    ...[400, 480, 560, 640].map((x, i) => F(`win${i}`, circle(x, 470, 28))),
    shape('wing', 'M 460 560 L 330 780 Q 320 810 355 810 L 420 805 Q 440 800 455 780 L 640 560 Z'),
    F('engine', roundRect(480, 640, 150, 70, 34)),
    I('eye', shinyEye(850, 515, 15)),
    lines('smile', 'M 850 575 Q 880 575 900 555'),
  ];
}

// ── 51. Bus ───────────────────────────────────────────────────────────────────
function bus(): Region[] {
  return [
    F('body', roundRect(80, 260, 840, 460, 70)),
    F('roofLight', roundRect(430, 215, 140, 50, 20)),
    ...[125, 270, 415].map((x, i) => F(`win${i}`, roundRect(x, 320, 125, 140, 22))),
    ...eyes(188, 415, 24, 10),
    smile(188, 436, 13),
    F('door', roundRect(565, 320, 125, 400, 18)),
    lines('doorLine', 'M 627 320 L 627 720'),
    shape('windshield', 'M 725 320 L 850 320 Q 880 325 890 360 L 905 470 L 725 470 Z'),
    lines('stripe', 'M 80 520 L 565 520 M 80 565 L 565 565 M 690 520 L 920 520 M 690 565 L 920 565'),
    F('light', circle(870, 625, 30)),
    F('tailLight', roundRect(90, 600, 30, 60, 10)),
    ...[270, 780].flatMap((x, i) => [F(`wheel${i}`, circle(x, 720, 88)), F(`hub${i}`, circle(x, 720, 38))]),
    lines('road', 'M 50 810 L 950 810 M 130 865 L 270 865 M 430 865 L 570 865 M 730 865 L 870 865'),
    F('cloudA', cloud(200, 170, 180)),
    F('cloudB', cloud(780, 150, 180)),
  ];
}

// ── 52. Bicycle ───────────────────────────────────────────────────────────────
function bicycle(): Region[] {
  const wheel = (x: number, p: string): Region[] => [
    F(`${p}Tire`, ring(x, 660, 180, 148)),
    lines(`${p}Spokes`, Array.from({ length: 6 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      return `M ${x - Math.cos(a) * 148} ${660 - Math.sin(a) * 148} L ${x + Math.cos(a) * 148} ${660 + Math.sin(a) * 148}`;
    }).join(' ')),
    F(`${p}Hub`, circle(x, 660, 26)),
  ];
  return [
    ...wheel(240, 'back'),
    ...wheel(760, 'front'),
    shape('frame', 'M 240 645 L 385 435 L 660 435 L 480 675 L 240 675 Z M 280 650 L 455 650 L 385 480 Z M 420 465 L 600 465 L 480 625 Z'),
    shape('fork', 'M 640 330 L 672 325 L 775 655 L 745 665 Z'),
    shape('seatPost', 'M 360 360 L 388 360 L 412 440 L 380 440 Z'),
    shape('seat', 'M 280 350 C 270 310 330 305 370 325 L 450 335 Q 470 350 445 362 L 310 372 Q 285 372 280 350 Z'),
    lines('bars', 'M 655 330 L 640 270 Q 650 235 700 245 M 640 270 Q 600 250 570 280'),
    shape('basket', 'M 690 300 L 880 300 L 850 430 L 720 430 Z'),
    lines('basketLines', 'M 700 340 L 871 340 M 710 385 L 861 385 M 750 300 L 762 430 M 820 300 L 808 430'),
    F('flowerA', fluffy(740, 255, 38, 38, 6)),
    F('flowerAMid', circle(740, 255, 18)),
    F('flowerB', fluffy(835, 250, 38, 38, 6)),
    F('flowerBMid', circle(835, 250, 18)),
    F('crank', circle(480, 660, 44)),
    lines('pedal', 'M 480 660 L 525 745 M 495 748 L 560 742'),
    lines('ground', 'M 50 842 L 950 842'),
    F('cloud', cloud(220, 220, 210)),
  ];
}

// ── 53. Kite ──────────────────────────────────────────────────────────────────
function kite(): Region[] {
  return [
    shape('tl', 'M 480 90 L 250 330 L 480 330 Z'),
    shape('tr', 'M 480 90 L 710 330 L 480 330 Z'),
    shape('bl', 'M 250 330 L 480 690 L 480 330 Z'),
    shape('br', 'M 710 330 L 480 690 L 480 330 Z'),
    F('face', circle(480, 330, 100)),
    ...eyes(480, 318, 38, 15),
    smile(480, 352, 24),
    lines('string', 'M 480 690 C 560 750 420 800 500 850 C 580 890 700 860 760 930'),
    ...([[510, 745, 20], [470, 810, -30], [580, 872, 5]] as const).flatMap(([x, y, d], i) => {
      const a = (d * Math.PI) / 180;
      return [
        F(`bowL${i}`, petalAt(x, y, a + Math.PI, 65, 48)),
        F(`bowR${i}`, petalAt(x, y, a, 65, 48)),
        F(`knot${i}`, circle(x, y, 12)),
      ];
    }),
    F('cloudA', cloud(160, 200, 190)),
    F('cloudB', cloud(840, 560, 200)),
    F('cloudC', cloud(190, 720, 200)),
    L('birdA', bird(800, 200, 40)),
    L('birdB', bird(880, 270, 28)),
  ];
}

// ── 54. Umbrella ──────────────────────────────────────────────────────────────
function umbrella(): Region[] {
  return [
    shape('handle', 'M 486 430 L 486 800 C 486 850 420 850 420 800 L 392 800 C 392 890 514 890 514 800 L 514 430 Z'),
    shape('canopy', 'M 500 170 C 270 170 110 320 100 520 Q 180 450 260 520 Q 340 450 420 520 Q 500 450 580 520 Q 660 450 740 520 Q 820 450 900 520 C 890 320 730 170 500 170 Z'),
    lines('ribs', 'M 500 170 C 350 230 270 370 260 520 M 500 170 C 440 260 420 390 420 520 M 500 170 C 560 260 580 390 580 520 M 500 170 C 650 230 730 370 740 520'),
    F('tip', roundRect(487, 120, 26, 55, 10)),
    ...twin('heart', 340, (x) => heart(x, 400, 28)),
    F('heartMid', heart(500, 390, 38)),
    ...twin('dropA', 170, (x) => drop(x, 640, 26, 42)),
    ...twin('dropB', 300, (x) => drop(x, 740, 26, 42)),
    ...twin('dropC', 150, (x) => drop(x, 840, 22, 36)),
    ...twin('cloud', 170, (x) => cloud(x, 150, 200)),
    lines('puddle', 'M 330 925 Q 500 895 670 925 M 400 955 Q 500 940 600 955'),
  ];
}

// ── 55. Gift ──────────────────────────────────────────────────────────────────
function gift(): Region[] {
  return [
    F('box', roundRect(200, 460, 600, 420, 20)),
    F('ribbonV', roundRect(440, 460, 120, 420, 2)),
    F('lid', roundRect(160, 350, 680, 130, 24)),
    F('ribbonLid', roundRect(430, 350, 140, 130, 4)),
    ...both('bow', 'M 490 340 C 430 200 270 130 230 220 C 200 310 340 360 490 350 Z'),
    ...both('bowIn', 'M 455 325 C 400 240 300 200 285 245 C 280 300 370 325 455 325 Z'),
    F('knot', roundRect(445, 290, 110, 80, 34)),
    ...twin('heartA', 320, (x) => heart(x, 570, 42)),
    ...twin('starA', 320, (x) => star(x, 730, 48, 22)),
    ...twin('dotA', 245, (x) => circle(x, 650, 18)),
    ...twin('dotB', 395, (x) => circle(x, 650, 18)),
    ...twin('dotC', 245, (x) => circle(x, 820, 18)),
    ...twin('dotD', 395, (x) => circle(x, 820, 18)),
    ...twin('sparkle', 120, (x) => sparkle(x, 200, 48)),
    lines('ground', 'M 90 882 L 910 882'),
  ];
}

// ── 56. Cloud ─────────────────────────────────────────────────────────────────
function cloudPage(): Region[] {
  return [
    F('sun', circle(760, 265, 130)),
    lines('rays', 'M 760 100 L 760 55 M 890 140 L 922 108 M 930 275 L 970 275 M 630 140 L 598 108'),
    shape('body', 'M 250 640 C 110 640 90 460 220 430 C 210 270 390 210 480 300 C 570 210 740 270 730 410 C 880 400 910 630 750 640 Z'),
    ...eyes(480, 465, 85, 30),
    smile(480, 515, 42),
    F('cheekL', ellipse(340, 530, 30, 20)),
    F('cheekR', ellipse(620, 530, 30, 20)),
    ...[230, 365, 500, 635, 770].map((x, i) => F(`drop${i}`, drop(x, i % 2 ? 820 : 740, 32, 52))),
    ...[297, 703].map((x, i) => F(`dropLow${i}`, drop(x, 890, 24, 40))),
    F('small', cloud(170, 230, 170)),
  ];
}

// ── 57. Moon ──────────────────────────────────────────────────────────────────
function moon(): Region[] {
  return [
    shape('moon', 'M 560 90 C 290 90 130 280 130 500 C 130 740 320 900 560 900 C 640 900 710 870 760 830 C 560 820 430 690 430 500 C 430 310 560 190 740 150 C 690 110 630 90 560 90 Z'),
    lines('eyeClosed', 'M 265 470 Q 300 510 345 480'),
    lines('lashes', 'M 270 482 L 252 500 M 295 494 L 288 516 M 322 492 L 328 514'),
    lines('smile', 'M 330 590 Q 370 620 410 585'),
    F('cheek', ellipse(290, 570, 32, 21)),
    F('craterA', circle(400, 210, 38)),
    F('craterB', circle(260, 320, 25)),
    F('craterC', circle(390, 760, 42)),
    F('starA', star(660, 370, 75, 36)),
    F('starB', star(850, 250, 48, 22)),
    F('starC', star(840, 530, 55, 26)),
    F('starD', star(640, 600, 40, 19)),
    F('cloud', cloud(780, 750, 270)),
    lines('zzz', 'M 560 400 L 595 400 L 560 440 L 595 440 M 510 470 L 535 470 L 510 500 L 535 500'),
  ];
}

// ── 58. Apple ─────────────────────────────────────────────────────────────────
function apple(): Region[] {
  return [
    shape('body', 'M 500 300 C 420 220 210 220 180 440 C 150 660 300 890 410 890 C 460 890 470 865 500 865 C 530 865 540 890 590 890 C 700 890 850 660 820 440 C 790 220 580 220 500 300 Z'),
    lines('dip', 'M 420 295 Q 500 350 580 295'),
    shape('stem', 'M 485 315 C 490 230 470 170 445 130 L 490 110 C 520 170 525 240 515 315 Z'),
    shape('leaf', 'M 520 220 C 550 110 680 70 780 110 C 760 220 640 270 520 220 Z'),
    lines('vein', 'M 530 215 Q 630 170 720 135'),
    lines('shine', 'M 250 480 Q 255 380 330 345'),
    ...eyes(500, 540, 95, 32),
    smile(500, 595, 48),
    ...twin('cheek', 330, (x) => ellipse(x, 610, 32, 21)),
    shape('worm', 'M 790 700 C 840 700 830 610 880 610 C 930 610 940 680 895 690 C 880 700 880 770 800 770 Z'),
    I('wormEye', circle(893, 645, 8)),
  ];
}

// ── 59. Watermelon ────────────────────────────────────────────────────────────
function watermelon(): Region[] {
  return [
    shape('rind', 'M 90 330 L 910 330 C 910 640 730 830 500 830 C 270 830 90 640 90 330 Z'),
    shape('white', 'M 135 330 L 865 330 C 865 610 700 780 500 780 C 300 780 135 610 135 330 Z'),
    shape('flesh', 'M 175 330 L 825 330 C 825 580 680 735 500 735 C 320 735 175 580 175 330 Z'),
    ...eyes(500, 470, 90, 30),
    smile(500, 520, 45),
    ...twin('cheek', 345, (x) => ellipse(x, 530, 28, 19)),
    ...[[250, 400], [330, 400], [430, 390], [570, 390], [670, 400], [750, 400], [270, 490], [730, 490], [360, 620], [640, 620], [450, 660], [550, 660]].map(([x, y], i) => I(`seed${i}`, ellipse(x, y, 9, 16))),
    ...twin('sparkle', 200, (x) => sparkle(x, 200, 48)),
    F('dropA', drop(400, 900, 22, 34)),
    F('dropB', drop(620, 910, 22, 34)),
    F('blossom', fluffy(500, 210, 50, 50, 6)),
    F('blossomMid', circle(500, 210, 24)),
  ];
}

// ── 60. Donut ─────────────────────────────────────────────────────────────────
function donut(): Region[] {
  const sprinkles = Array.from({ length: 22 }, (_, i) => {
    const a = i * 2.4;
    const r = 185 + (i % 3) * 50;
    const [x, y] = [500 + Math.cos(a) * r, 500 + Math.sin(a) * r];
    const t = i * 1.3;
    return { x, y, dx: Math.cos(t) * 15, dy: Math.sin(t) * 15 };
  }).filter(({ x, y }) => y < 520 || Math.abs(x - 500) > 190);
  return [
    F('dough', circle(500, 500, 390)),
    F('icing', fluffy(500, 500, 315, 315, 13, 0.2)),
    F('holeRim', circle(500, 500, 135)),
    F('hole', circle(500, 500, 105)),
    lines('sprinkles', sprinkles.map(({ x, y, dx, dy }) => `M ${x - dx} ${y - dy} L ${x + dx} ${y + dy}`).join(' ')),
    ...eyes(500, 685, 80, 24),
    smile(500, 720, 34),
    ...twin('sparkle', 110, (x) => sparkle(x, 130, 48)),
  ];
}

// ── 61. Fox ───────────────────────────────────────────────────────────────────
function fox(): Region[] {
  return [
    shape('tail', 'M 640 880 C 800 900 900 790 880 640 C 875 590 850 550 815 530 C 800 600 740 620 710 680 C 690 730 690 770 640 800 Z'),
    shape('tailTip', 'M 815 530 C 850 550 875 590 880 640 Q 850 625 830 650 Q 805 620 775 630 C 795 605 810 575 815 530 Z'),
    ...sitting(),
    ...both('ear', 'M 285 320 C 260 220 265 140 290 95 C 350 120 410 160 450 220 Z'),
    ...both('earIn', 'M 312 260 C 298 210 300 175 310 150 C 345 170 375 190 400 220 Z'),
    shape('head', 'M 500 185 C 380 185 280 230 265 340 C 260 390 230 410 215 430 C 280 440 300 470 350 505 Q 440 570 500 570 Q 560 570 650 505 C 700 470 720 440 785 430 C 770 410 740 390 735 340 C 720 230 620 185 500 185 Z'),
    ...both('cheekFur', 'M 215 430 C 300 390 400 400 465 480 Q 480 530 500 570 Q 440 570 350 505 C 300 470 280 440 215 430 Z'),
    ...eyes(500, 370, 105, 27),
    ...snout(500, 480, 24),
  ];
}

// ── 62. Deer ──────────────────────────────────────────────────────────────────
function deer(): Region[] {
  return [
    ...sitting(),
    ...both('antler', 'M 425 210 C 400 150 340 150 300 100 C 290 80 310 65 325 85 C 340 105 360 112 375 118 C 365 90 365 65 375 50 C 390 40 400 55 398 70 C 400 110 420 130 440 160 L 460 200 Z'),
    ...both('ear', 'M 320 290 C 240 210 160 220 130 260 C 170 340 250 370 325 350 Z'),
    ...both('earIn', 'M 300 300 C 250 250 205 245 175 268 C 210 315 260 335 305 330 Z'),
    shape('head', 'M 500 180 C 370 180 300 260 305 350 C 310 420 370 450 390 500 C 410 560 460 575 500 575 C 540 575 590 560 610 500 C 630 450 690 420 695 350 C 700 260 630 180 500 180 Z'),
    ...eyes(500, 355, 110, 29),
    F('muzzle', ellipse(500, 495, 88, 65)),
    ...snout(500, 475, 26),
    F('spotA', ellipse(500, 235, 16, 20)),
    ...twin('spotB', 450, (x) => ellipse(x, 260, 13, 17)),
    ...twin('cheek', 370, (x) => ellipse(x, 420, 24, 16)),
    ...twin('bodySpotA', 352, (x) => circle(x, 805, 15)),
  ];
}

// ── 63. Koala ─────────────────────────────────────────────────────────────────
function koala(): Region[] {
  return [
    F('trunk', roundRect(690, 60, 130, 880, 10)),
    lines('bark', 'M 725 130 L 725 220 M 785 250 L 785 330 M 730 480 L 730 560 M 780 860 L 780 920'),
    shape('branch', 'M 815 220 C 860 210 890 180 910 150 L 940 175 C 910 220 870 260 815 270 Z'),
    shape('leafA', 'M 915 160 C 870 110 880 60 910 40 C 950 80 950 120 915 160 Z'),
    ...sitting(),
    ...twin('ear', 250, (x) => fluffy(x, 270, 100, 100, 9)),
    ...twin('earIn', 255, (x) => circle(x, 275, 58)),
    F('head', ellipse(500, 375, 230, 200)),
    ...eyes(500, 355, 110, 27),
    shape('nose', 'M 500 340 C 455 340 445 400 450 445 C 455 480 545 480 550 445 C 555 400 545 340 500 340 Z'),
    smile(500, 498, 38),
    ...twin('cheek', 345, (x) => ellipse(x, 440, 28, 19)),
    shape('sprig', 'M 395 720 C 440 640 540 640 600 690 C 550 760 460 770 395 720 Z'),
    lines('sprigVein', 'M 395 720 Q 490 690 575 692'),
    F('paw', circle(400, 725, 36)),
  ];
}

// ── 64. Hedgehog ──────────────────────────────────────────────────────────────
function hedgehog(): Region[] {
  return [
    F('spines', star(450, 505, 315, 245, 20)),
    ...[300, 420, 560].map((x, i) => F(`foot${i}`, ellipse(x, 815, 58, 34))),
    shape('body', 'M 640 330 C 560 330 520 420 530 520 C 480 640 330 640 260 700 C 280 780 380 815 500 815 L 620 815 C 760 800 800 730 810 660 C 850 640 910 640 920 610 C 920 580 860 560 830 500 C 800 400 740 330 640 330 Z'),
    F('ear', circle(610, 390, 48)),
    F('earIn', circle(610, 392, 25)),
    I('eye', shinyEye(735, 510, 26)),
    I('nose', circle(912, 604, 25)),
    lines('smile', 'M 765 645 Q 810 680 855 635'),
    F('cheek', ellipse(690, 600, 28, 19)),
    lines('spineLines', 'M 250 420 L 220 385 M 330 370 L 312 325 M 420 350 L 415 305 M 210 520 L 165 505 M 330 480 L 300 450 M 420 440 L 405 400 M 290 580 L 250 565 M 400 550 L 370 520 M 215 620 L 175 625'),
    F('apple', circle(400, 180, 52)),
    lines('appleStem', 'M 400 135 Q 405 100 435 92'),
    lines('ground', 'M 80 850 L 930 850'),
  ];
}

// ── 65. Sheep ─────────────────────────────────────────────────────────────────
function sheep(): Region[] {
  return [
    ...[330, 430, 580, 680].map((x, i) => F(`leg${i}`, roundRect(x - 32, 700, 64, 160, 22))),
    F('wool', fluffy(520, 580, 270, 185, 15)),
    F('tail', fluffy(830, 540, 42, 38, 6)),
    ...([[250, 410, -25], [530, 410, 25]] as const).map(([x, y, d], i) => F(`ear${i}`, oval(x, y, 78, 36, d))),
    shape('head', 'M 390 280 C 290 280 260 370 275 470 C 285 560 330 610 390 610 C 450 610 495 560 505 470 C 520 370 490 280 390 280 Z'),
    F('woolTop', fluffy(390, 290, 105, 62, 9)),
    ...eyes(390, 440, 55, 22),
    ...snout(390, 520, 17),
    lines('curls', 'M 600 480 C 640 450 670 490 640 505 M 690 580 C 730 550 760 590 730 605 M 560 610 C 600 580 630 620 600 635'),
    lines('ground', 'M 80 862 L 920 862 M 160 860 Q 156 825 136 815 M 160 860 Q 170 828 190 820 M 850 860 Q 846 825 826 815 M 850 860 Q 860 828 880 820'),
    F('cloud', cloud(790, 230, 210)),
    F('flower', fluffy(230, 800, 32, 32, 6)),
    F('flowerMid', circle(230, 800, 15)),
  ];
}

// ── 66. Hamster ───────────────────────────────────────────────────────────────
function hamster(): Region[] {
  return [
    ...twin('foot', 390, (x) => ellipse(x, 875, 80, 36)),
    shape('body', 'M 500 180 C 330 180 250 290 240 430 C 160 560 180 860 390 870 L 610 870 C 820 860 840 560 760 430 C 750 290 670 180 500 180 Z'),
    ...twin('ear', 305, (x) => circle(x, 215, 72)),
    ...twin('earIn', 305, (x) => circle(x, 215, 38)),
    F('belly', ellipse(500, 710, 185, 145)),
    ...eyes(500, 385, 110, 30),
    ...twin('cheek', 320, (x) => ellipse(x, 475, 68, 56)),
    ...snout(500, 435, 20),
    shape('teeth', 'M 482 482 L 518 482 L 516 512 L 484 512 Z'),
    shape('seed', 'M 500 570 C 430 650 425 760 500 780 C 575 760 570 650 500 570 Z'),
    lines('seedLines', 'M 500 610 L 500 765 M 475 650 Q 462 700 475 750 M 525 650 Q 538 700 525 750'),
    ...twin('paw', 415, (x) => oval(x, 690, 56, 36, x < 500 ? 20 : -20)),
    F('seedB', oval(130, 880, 44, 24, -20)),
    F('seedC', oval(880, 880, 44, 24, 20)),
  ];
}

// ── 67. Squirrel ──────────────────────────────────────────────────────────────
function squirrel(): Region[] {
  return [
    shape('tail', 'M 620 880 C 780 890 880 800 860 670 C 850 590 780 560 790 480 C 800 420 850 430 870 470 C 940 380 890 210 760 210 C 620 210 570 340 600 460 C 630 580 640 680 600 760 Z'),
    lines('tailLine', 'M 690 810 C 780 760 770 660 720 580 C 670 480 680 330 770 300'),
    F('footL', ellipse(380, 868, 85, 32)),
    F('footR', ellipse(560, 868, 85, 32)),
    shape('body', 'M 370 530 C 290 640 280 820 360 870 L 590 870 C 680 800 670 640 590 530 Z'),
    F('belly', ellipse(465, 720, 100, 130)),
    shape('earL', 'M 300 270 C 270 180 280 110 300 80 C 350 110 390 160 405 215 Z'),
    shape('earR', 'M 560 215 C 575 160 615 110 665 80 C 685 110 695 180 665 270 Z'),
    F('head', ellipse(482, 375, 215, 185)),
    ...eyes(482, 365, 95, 28),
    ...snout(482, 430, 22),
    F('cheekL', ellipse(335, 440, 28, 19)),
    F('cheekR', ellipse(630, 440, 28, 19)),
    shape('nut', 'M 390 680 C 390 780 440 810 465 830 C 490 810 540 780 540 680 Z'),
    shape('nutCap', 'M 370 685 C 370 610 560 610 560 685 Q 465 710 370 685 Z'),
    lines('nutStem', 'M 465 628 L 470 595'),
    F('pawL', oval(375, 720, 46, 32, 30)),
    F('pawR', oval(555, 720, 46, 32, -30)),
  ];
}

// ── 68. Raccoon ───────────────────────────────────────────────────────────────
function raccoon(): Region[] {
  return [
    shape('tail', 'M 640 890 C 800 910 900 800 880 650 C 870 570 800 540 760 590 C 730 640 770 700 730 760 C 710 790 680 800 640 800 Z'),
    lines('tailRings', 'M 755 605 Q 820 570 872 620 M 757 680 Q 830 670 882 705 M 725 765 Q 790 780 838 820 M 670 798 Q 700 840 715 885'),
    ...sitting(),
    ...both('ear', 'M 295 300 C 255 210 260 140 285 110 C 350 115 410 150 440 200 Z'),
    ...both('earIn', 'M 318 250 C 300 205 300 175 308 158 C 345 165 370 180 388 205 Z'),
    shape('head', 'M 500 180 C 360 180 265 260 255 380 C 230 420 225 440 215 460 C 300 540 400 570 500 570 C 600 570 700 540 785 460 C 775 440 770 420 745 380 C 735 260 640 180 500 180 Z'),
    ...both('mask', 'M 480 380 C 430 290 330 300 262 420 C 300 480 420 490 480 430 Z'),
    ...eyes(500, 390, 110, 28),
    ...snout(500, 470, 25),
    lines('forehead', 'M 500 182 L 500 300 M 465 200 Q 475 250 470 290 M 535 200 Q 525 250 530 290'),
  ];
}

// ── 69. Flamingo ──────────────────────────────────────────────────────────────
function flamingo(): Region[] {
  return [
    F('sun', circle(720, 220, 95)),
    lines('legs', 'M 490 680 L 490 900 M 510 680 L 510 900 M 560 660 L 660 760 L 530 800 M 575 645 L 695 760 L 535 820'),
    shape('foot', 'M 500 880 L 420 915 L 560 915 Z'),
    shape('body', 'M 350 560 C 350 460 330 400 380 330 C 420 270 400 220 370 200 C 330 180 300 200 290 240 L 240 250 C 220 170 290 110 370 120 C 480 130 500 240 460 330 C 440 380 430 420 440 440 C 560 380 740 420 850 540 C 790 540 780 560 770 590 C 720 690 600 720 510 710 C 410 700 350 640 350 560 Z'),
    shape('beak', 'M 294 185 C 220 190 180 250 195 330 C 230 330 260 290 290 250 Q 305 220 294 185 Z'),
    lines('beakTip', 'M 188 275 Q 225 270 262 285'),
    I('eye', shinyEye(350, 175, 15)),
    shape('wing', 'M 440 540 C 520 450 680 470 760 560 C 710 570 710 590 670 600 C 640 640 600 620 570 645 C 500 660 440 620 440 540 Z'),
    lines('feathers', 'M 520 560 Q 580 590 640 560 M 510 605 Q 550 625 590 605'),
    lines('water', 'M 70 910 Q 125 880 180 910 T 290 910 T 400 910 M 590 910 Q 645 880 700 910 T 810 910 T 920 910'),
    shape('reedA', 'M 830 900 C 820 760 850 700 880 650 C 890 730 880 820 855 900 Z'),
    shape('reedB', 'M 800 900 C 790 820 760 780 740 760 C 740 820 760 870 780 900 Z'),
  ];
}

// ── 70. Swan ──────────────────────────────────────────────────────────────────
function swan(): Region[] {
  return [
    shape('body', 'M 330 270 C 330 180 260 130 190 150 C 130 165 110 215 130 260 C 160 300 215 280 240 280 C 270 340 190 420 170 530 C 150 700 260 800 450 800 L 640 800 C 820 790 920 640 900 440 C 810 510 700 540 560 510 C 460 490 390 500 330 530 C 270 540 330 400 330 270 Z'),
    shape('beak', 'M 128 200 C 90 215 60 245 50 280 C 90 290 130 280 158 262 Q 135 235 128 200 Z'),
    I('eye', shinyEye(200, 205, 16)),
    shape('wing', 'M 340 620 C 400 530 560 540 830 510 C 800 560 790 580 750 590 C 740 640 700 660 660 655 C 640 700 590 710 550 695 C 470 740 350 710 340 620 Z'),
    lines('feathers', 'M 750 590 Q 670 600 610 585 M 660 655 Q 590 655 540 635 M 550 695 Q 490 690 450 665'),
    shape('crown', 'M 200 142 L 175 75 L 215 100 L 240 55 L 262 102 L 305 85 L 285 160 Q 240 130 200 142 Z'),
    lines('water', 'M 70 820 Q 125 790 180 820 T 290 820 T 400 820 T 510 820 T 620 820 T 730 820 T 840 820 T 930 818 M 190 890 Q 240 865 290 890 T 390 890 M 620 890 Q 670 865 720 890 T 820 890'),
    F('sun', circle(760, 220, 85)),
    F('cloud', cloud(530, 280, 190)),
    F('heart', heart(420, 140, 38)),
  ];
}

// ── 71. Peacock ───────────────────────────────────────────────────────────────
function peacock(): Region[] {
  const feathers = (n: number, r: number, wide: number, p: string): Region[] =>
    Array.from({ length: n }, (_, i) => {
      const a = Math.PI + (Math.PI * (i + 0.5)) / n;
      const x = 500 + Math.cos(a) * r;
      const y = 620 + Math.sin(a) * r;
      const deg = (a * 180) / Math.PI;
      return [
        F(`${p}${i}`, oval(500 + Math.cos(a) * r * 0.62, 620 + Math.sin(a) * r * 0.62, r * 0.6, wide, deg)),
        F(`${p}Eye${i}`, oval(x, y, wide * 0.62, wide * 0.5, deg)),
        F(`${p}Dot${i}`, circle(x, y, wide * 0.24)),
      ];
    }).flat();
  return [
    ...feathers(9, 390, 72, 'big'),
    ...feathers(7, 260, 58, 'small'),
    lines('legs', 'M 465 850 L 465 920 L 435 940 M 465 920 L 485 942 M 535 850 L 535 920 L 515 942 M 535 920 L 565 940'),
    ...both('wing', 'M 420 640 C 350 680 350 780 400 810 C 440 780 450 720 445 670 Z'),
    shape('body', 'M 500 360 C 440 360 415 410 425 460 C 440 530 390 600 385 700 C 385 800 430 860 500 860 C 570 860 615 800 615 700 C 610 600 560 530 575 460 C 585 410 560 360 500 360 Z'),
    lines('chest', 'M 440 660 Q 470 695 500 660 Q 530 695 560 660 M 440 725 Q 470 760 500 725 Q 530 760 560 725 M 470 790 Q 500 822 530 790'),
    lines('crest', 'M 500 360 L 500 290 M 480 365 L 455 300 M 520 365 L 545 300'),
    F('crestA', circle(500, 278, 15)),
    F('crestB', circle(450, 288, 15)),
    F('crestC', circle(550, 288, 15)),
    ...eyes(500, 425, 32, 14),
    shape('beak', 'M 482 450 Q 500 438 518 450 L 500 485 Z'),
  ];
}

// ── 72. Seahorse ──────────────────────────────────────────────────────────────
function seahorse(): Region[] {
  return [
    shape('backFin', 'M 610 430 C 700 420 750 480 740 560 C 700 560 660 580 620 610 Z'),
    lines('finLines', 'M 622 470 L 715 485 M 628 520 L 728 535 M 628 565 L 690 562'),
    shape('body', 'M 440 150 C 540 110 640 180 630 290 C 625 350 590 370 600 420 C 650 520 660 620 600 720 C 560 790 480 800 460 840 C 445 880 500 900 520 870 C 530 850 510 840 500 845 C 520 810 575 830 570 880 C 560 950 430 960 400 880 C 380 790 440 750 440 680 C 430 620 370 600 380 500 C 385 430 430 400 420 370 C 380 350 320 370 270 380 C 240 385 230 340 260 325 C 320 300 340 280 360 240 C 370 200 400 165 440 150 Z'),
    shape('belly', 'M 418 420 C 370 500 390 570 435 640 C 480 600 490 480 418 420 Z'),
    lines('bellyLines', 'M 397 475 Q 430 490 466 480 M 393 530 Q 430 545 470 530 M 410 585 Q 435 595 458 585'),
    shape('crest', 'M 430 155 C 410 120 420 85 440 70 C 455 85 465 100 470 118 C 480 85 500 65 525 60 C 530 85 530 105 525 125 C 550 105 580 100 600 110 C 595 140 585 160 570 175 C 530 135 475 135 430 155 Z'),
    I('eye', shinyEye(465, 255, 27)),
    lines('smile', 'M 340 355 Q 380 375 405 340'),
    F('cheek', ellipse(530, 310, 28, 19)),
    F('bubbleA', circle(220, 230, 36)),
    F('bubbleB', circle(160, 150, 24)),
    F('bubbleC', circle(260, 130, 16)),
    shape('weedA', 'M 180 940 C 120 850 210 780 160 690 C 140 640 170 600 190 580 C 190 640 230 690 215 750 C 200 820 240 870 225 940 Z'),
    shape('weedB', 'M 800 940 C 750 870 830 800 790 730 C 810 690 830 680 845 670 C 840 730 870 780 855 830 C 845 870 860 900 850 940 Z'),
    F('starfish', star(700, 900, 58, 27)),
  ];
}

// ── 73. Mermaid ───────────────────────────────────────────────────────────────
/** Friendly girl's face with a swept fringe, centred on x = 500. */
function girlHead(y: number): Region[] {
  return [
    F('head', ellipse(500, y, 122, 124)),
    shape('fringe', `M 376 ${y + 18} C 362 ${y - 100} 435 ${y - 145} 500 ${y - 145} C 565 ${y - 145} 638 ${y - 100} 624 ${y + 18} C 595 ${y - 5} 570 ${y - 45} 555 ${y - 80} C 520 ${y - 28} 435 ${y} 376 ${y + 18} Z`),
    ...eyes(500, y + 26, 50, 17),
    smile(500, y + 68, 24),
    ...twin('cheek', 418, (x) => ellipse(x, y + 58, 17, 11)),
  ];
}

function mermaid(): Region[] {
  return [
    shape('hairBack', 'M 500 120 C 320 120 300 290 310 410 C 315 480 250 520 270 600 C 290 660 350 680 400 640 L 600 640 C 650 680 710 660 730 600 C 750 520 685 480 690 410 C 700 290 680 120 500 120 Z'),
    shape('fluke', 'M 692 775 C 630 720 610 650 635 600 C 690 610 712 640 718 680 C 755 645 810 635 850 660 C 840 735 775 785 692 775 Z'),
    shape('tail', 'M 428 560 C 380 680 420 865 560 875 C 640 880 695 835 722 775 L 675 742 C 655 785 620 795 595 770 C 565 735 585 640 572 560 Z'),
    lines('scales', 'M 425 620 Q 450 650 475 620 Q 500 650 525 620 Q 550 650 575 620 M 420 680 Q 445 710 470 680 Q 495 710 520 680 Q 545 710 572 680 M 432 740 Q 460 770 488 740 Q 516 770 544 740 M 470 800 Q 500 830 530 795 Q 560 830 590 800'),
    shape('torso', 'M 440 440 L 560 440 C 555 490 560 530 574 575 Q 500 610 426 575 C 440 530 445 490 440 440 Z'),
    ...both('shell', 'M 445 495 C 440 450 490 445 500 490 Q 475 515 445 495 Z'),
    ...both('arm', 'M 438 440 C 380 460 340 520 345 580 C 350 610 385 610 388 580 C 390 540 415 510 440 495 Z'),
    ...girlHead(300),
    F('hairStar', star(610, 215, 45, 21)),
    lines('rock', 'M 90 900 Q 300 860 500 895 T 910 890'),
    ...twin('bubbleA', 170, (x) => circle(x, 330, 34)),
    ...twin('bubbleB', 220, (x) => circle(x, 220, 20)),
    F('shellSand', fromSvg('M 180 880 C 120 790 260 750 290 800 C 310 840 280 870 260 880 Z')),
    lines('shellSandLines', 'M 220 878 L 190 815 M 220 878 L 225 788 M 220 878 L 268 805'),
  ];
}

// ── 74. Fairy ─────────────────────────────────────────────────────────────────
function fairy(): Region[] {
  return [
    ...both('wingUp', 'M 450 480 C 380 330 200 230 120 300 C 60 380 160 540 440 530 Z'),
    ...both('wingLow', 'M 440 530 C 280 530 170 620 200 710 C 250 790 400 690 455 570 Z'),
    ...twin('wingDot', 215, (x) => circle(x, 380, 38)),
    ...twin('wingDotB', 275, (x) => circle(x, 665, 28)),
    F('bun', circle(500, 125, 68)),
    ...twin('leg', 460, (x) => roundRect(x - 22, 740, 44, 140, 18)),
    ...both('shoe', 'M 435 850 L 485 850 L 485 905 L 400 905 C 400 880 435 885 435 850 Z'),
    shape('dress', 'M 445 450 L 555 450 L 565 560 C 640 610 690 690 700 770 L 640 740 L 600 800 L 550 755 L 500 815 L 450 755 L 400 800 L 360 740 L 300 770 C 310 690 360 610 435 560 Z'),
    lines('petals', 'M 450 755 Q 445 650 470 575 M 550 755 Q 555 650 530 575 M 360 740 Q 390 650 445 570 M 640 740 Q 610 650 555 570'),
    F('belt', roundRect(425, 545, 150, 28, 14)),
    shape('armL', 'M 445 460 C 380 490 340 560 350 620 C 365 645 395 635 395 605 C 395 570 420 535 450 520 Z'),
    shape('armR', 'M 555 460 C 610 470 660 440 690 385 C 715 370 735 395 720 415 C 690 490 620 530 553 520 Z'),
    lines('wand', 'M 700 440 L 760 235'),
    F('wandStar', star(772, 175, 72, 33)),
    F('hand', circle(712, 395, 24)),
    ...girlHead(315),
    F('sparkleA', sparkle(910, 170, 38)),
    F('sparkleB', sparkle(170, 170, 45)),
    F('sparkleC', sparkle(880, 640, 36)),
  ];
}

// ── 75. Ballerina ─────────────────────────────────────────────────────────────
function ballerina(): Region[] {
  return [
    F('bun', circle(500, 125, 68)),
    shape('legBack', 'M 520 650 C 600 720 690 730 770 710 L 785 745 C 690 790 580 780 490 700 Z'),
    shape('shoeBack', 'M 765 705 C 810 680 860 670 880 690 C 870 730 820 755 780 752 Z'),
    shape('leg', 'M 455 660 L 475 860 L 520 860 L 530 660 Z'),
    shape('shoe', 'M 470 840 L 524 840 C 525 890 515 930 498 945 C 480 930 470 890 470 840 Z'),
    lines('ribbon', 'M 468 790 L 526 815 M 526 790 L 468 815'),
    shape('tutuLow', 'M 440 580 C 330 590 220 640 195 710 Q 235 740 270 712 Q 310 750 350 720 Q 400 760 450 727 Q 500 765 550 727 Q 600 760 650 720 Q 690 750 730 712 Q 765 740 805 710 C 780 640 670 590 560 580 Z'),
    shape('tutuTop', 'M 440 565 C 350 570 270 600 250 655 Q 290 680 325 655 Q 370 690 410 662 Q 455 695 500 665 Q 545 695 590 662 Q 630 690 675 655 Q 710 680 750 655 C 730 600 650 570 560 565 Z'),
    shape('bodice', 'M 440 445 Q 500 490 560 445 L 562 580 Q 500 600 438 580 Z'),
    ...both('arm', 'M 442 450 C 330 450 250 340 290 190 C 300 160 335 170 330 200 C 305 310 360 390 445 400 Z'),
    ...girlHead(310),
    F('flower', fluffy(590, 185, 34, 34, 6)),
    F('flowerMid', circle(590, 185, 15)),
    ...twin('star', 170, (x) => star(x, 470, 42, 20)),
    lines('floor', 'M 100 948 L 900 948'),
  ];
}

// ── 76. Kitty (bow) ───────────────────────────────────────────────────────────
function kittyBow(): Region[] {
  return [
    shape('tail', 'M 640 830 C 760 850 810 780 780 700 C 770 665 815 650 832 685 C 880 800 800 910 640 885 Z'),
    ...twin('foot', 415, (x) => ellipse(x, 890, 72, 40)),
    shape('dress', 'M 410 560 L 590 560 C 620 660 680 770 710 850 Q 660 880 605 855 Q 555 890 500 860 Q 445 890 395 855 Q 340 880 290 850 C 320 770 380 660 410 560 Z'),
    ...both('arm', 'M 405 580 C 340 610 290 680 300 740 C 320 775 360 765 365 730 C 370 700 390 670 415 650 Z'),
    F('pocket', heart(500, 725, 62)),
    ...both('ear', 'M 270 340 C 235 230 235 150 260 115 C 330 125 410 160 455 210 Z'),
    ...both('earIn', 'M 300 260 C 282 215 280 185 288 165 C 330 175 365 195 390 215 Z'),
    F('head', ellipse(500, 375, 260, 205)),
    ...eyes(500, 385, 120, 27),
    ...snout(500, 445, 18),
    bothLines('whiskers', 'M 300 430 L 195 410 M 300 460 L 190 465 M 305 490 L 205 520'),
    ...twin('cheek', 350, (x) => ellipse(x, 470, 26, 17)),
    shape('bowL', 'M 660 215 C 610 130 520 110 515 180 C 510 260 590 280 660 225 Z'),
    shape('bowR', 'M 680 215 C 700 120 790 90 810 155 C 825 230 750 270 680 230 Z'),
    F('bowKnot', circle(670, 218, 32)),
    F('heartA', heart(130, 270, 40)),
    F('heartB', heart(880, 330, 32)),
  ];
}

// ── 77. Robot cat ─────────────────────────────────────────────────────────────
function robotCat(): Region[] {
  return [
    lines('tail', 'M 670 800 L 760 800 L 760 700 L 830 700 L 830 640'),
    F('tailBall', circle(830, 610, 34)),
    ...both('ear', 'M 285 290 L 270 120 L 440 190 Z'),
    ...both('earIn', 'M 312 230 L 306 172 L 372 200 Z'),
    ...twin('leg', 400, (x) => roundRect(x - 55, 840, 110, 80, 26)),
    F('neck', roundRect(440, 500, 120, 70, 8)),
    ...both('arm', 'M 325 590 C 240 600 200 680 215 750 L 275 750 C 275 710 290 680 325 670 Z'),
    ...twin('paw', 245, (x) => circle(x, 775, 48)),
    F('body', roundRect(315, 555, 370, 310, 70)),
    F('panel', roundRect(375, 610, 250, 150, 26)),
    F('fish', ellipse(485, 685, 62, 38)),
    shape('fishTail', 'M 545 685 L 595 650 L 595 720 Z'),
    I('fishEye', circle(455, 678, 6)),
    ...[430, 500, 570].map((x, i) => F(`btn${i}`, circle(x, 810, 20))),
    F('head', roundRect(240, 185, 520, 340, 120)),
    F('screen', roundRect(290, 235, 420, 240, 85)),
    ...eyes(500, 330, 110, 35),
    ...snout(500, 390, 18),
    bothLines('whiskers', 'M 235 330 L 145 305 M 235 365 L 135 370 M 240 400 L 150 435'),
    lines('antenna', 'M 500 185 L 500 125'),
    F('antennaStar', star(500, 90, 48, 23)),
  ];
}

// ── 78. Angel ─────────────────────────────────────────────────────────────────
function angel(): Region[] {
  return [
    ...both('wing', 'M 440 520 C 380 400 230 330 100 370 C 90 430 120 470 160 485 C 140 530 170 570 220 575 C 210 620 260 650 310 635 C 340 670 420 640 445 590 Z'),
    bothLines('wingLines', 'M 160 485 Q 230 490 280 470 M 220 575 Q 280 570 325 540 M 310 635 Q 350 620 380 585'),
    shape('hairBack', 'M 500 170 C 330 170 330 310 340 420 C 330 480 320 520 350 550 C 390 570 430 540 440 500 L 560 500 C 570 540 610 570 650 550 C 680 520 670 480 660 420 C 670 310 670 170 500 170 Z'),
    ...twin('foot', 455, (x) => ellipse(x, 900, 40, 24)),
    shape('gown', 'M 440 480 L 560 480 C 580 620 680 760 710 880 Q 655 910 605 882 Q 555 915 500 885 Q 445 915 395 882 Q 345 910 290 880 C 320 760 420 620 440 480 Z'),
    lines('folds', 'M 470 660 Q 455 770 425 850 M 530 660 Q 545 770 575 850'),
    ...both('sleeve', 'M 442 490 C 370 520 330 590 340 640 C 380 670 440 650 475 610 L 450 560 Z'),
    F('heart', heart(500, 605, 58)),
    ...twin('hand', 452, (x) => circle(x, 615, 25)),
    ...girlHead(350),
    F('halo', ellipse(500, 135, 120, 34)),
    F('haloIn', ellipse(500, 135, 85, 17)),
    ...twin('starA', 170, (x) => star(x, 210, 45, 21)),
    ...twin('starB', 180, (x) => star(x, 760, 38, 18)),
  ];
}

// ── 79. Strawberry ────────────────────────────────────────────────────────────
function strawberry(): Region[] {
  return [
    shape('body', 'M 500 270 C 340 220 180 290 190 460 C 200 660 390 850 500 900 C 610 850 800 660 810 460 C 820 290 660 220 500 270 Z'),
    shape('leaves', 'M 500 235 C 440 160 330 160 260 220 C 310 230 330 250 335 290 C 380 270 410 290 430 345 C 450 310 480 300 500 300 C 520 300 550 310 570 345 C 590 290 620 270 665 290 C 670 250 690 230 740 220 C 670 160 560 160 500 235 Z'),
    shape('stem', 'M 482 240 C 490 180 470 130 440 95 L 485 75 C 520 120 530 180 518 240 Z'),
    ...eyes(500, 490, 95, 32),
    smile(500, 545, 46),
    ...twin('cheek', 335, (x) => ellipse(x, 560, 32, 21)),
    ...[[270, 390], [730, 390], [370, 400], [630, 400], [500, 400], [260, 500], [740, 500], [320, 650], [680, 650], [430, 670], [570, 670], [500, 750], [410, 760], [590, 760], [500, 835]].map(([x, y], i) => F(`seed${i}`, drop(x, y, 11, 19))),
    ...twin('sparkle', 120, (x) => sparkle(x, 200, 45)),
  ];
}

// ── 80. Chubby cat ────────────────────────────────────────────────────────────
function chubbyCat(): Region[] {
  return [
    shape('tail', 'M 760 800 C 930 800 990 640 940 520 C 915 470 860 495 875 545 C 895 620 860 690 780 700 Z'),
    lines('tailLines', 'M 882 580 Q 920 585 958 570 M 878 640 Q 915 660 950 655'),
    ...both('ear', 'M 220 420 C 190 320 195 230 220 195 C 290 210 360 250 400 300 Z'),
    ...both('earIn', 'M 250 345 C 232 300 232 270 240 250 C 285 262 320 282 340 305 Z'),
    shape('body', 'M 500 270 C 260 270 130 420 130 600 C 130 780 260 850 500 850 C 740 850 870 780 870 600 C 870 420 740 270 500 270 Z'),
    lines('stripes', 'M 500 272 L 500 350 M 430 280 L 440 340 M 570 280 L 560 340'),
    ...eyes(500, 490, 140, 34),
    ...snout(500, 545, 22),
    bothLines('whiskers', 'M 310 550 L 215 520 M 310 580 L 230 590'),
    ...twin('cheek', 320, (x) => ellipse(x, 605, 36, 23)),
    ...twin('paw', 390, (x) => ellipse(x, 840, 80, 40)),
    bothLines('toes', 'M 368 820 L 368 845 M 408 820 L 408 845'),
    shape('fish', 'M 385 740 C 430 680 540 680 590 735 L 640 700 L 640 780 L 590 748 C 540 800 430 800 385 740 Z'),
    I('fishEye', circle(425, 733, 7)),
    lines('fishLines', 'M 460 712 Q 475 740 460 770 M 505 725 Q 515 740 505 757 M 545 725 Q 555 740 545 757'),
    F('yarn', circle(170, 860, 68)),
    lines('yarnLines', 'M 110 830 Q 170 850 205 915 M 130 805 Q 200 830 230 885 M 105 875 Q 150 880 170 925 M 235 880 Q 290 930 340 905'),
  ];
}

// ═══ Challenge pages — many more regions, for a kid who wants a harder tô màu ═══

// ── 81. Mandala hoa ───────────────────────────────────────────────────────────
function mandalaFlower(): Region[] {
  const cx = 500;
  const cy = 500;
  const regions: Region[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    regions.push(F(`petalA${i}`, petalAt(cx, cy, a, 95, 40)));
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    const mx = cx + Math.cos(a) * 165;
    const my = cy + Math.sin(a) * 165;
    const p1: [number, number] = [mx + Math.cos(a) * 38, my + Math.sin(a) * 38];
    const p2: [number, number] = [mx + Math.cos(a + Math.PI / 2) * 30, my + Math.sin(a + Math.PI / 2) * 30];
    const p3: [number, number] = [mx - Math.cos(a) * 38, my - Math.sin(a) * 38];
    const p4: [number, number] = [mx - Math.cos(a + Math.PI / 2) * 30, my - Math.sin(a + Math.PI / 2) * 30];
    regions.push(F(`diamond${i}`, polygon([p1, p2, p3, p4])));
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    regions.push(F(`petalB${i}`, petalAt(cx, cy, a, 250, 34)));
    const tx = cx + Math.cos(a) * 250;
    const ty = cy + Math.sin(a) * 250;
    regions.push(F(`dot${i}`, circle(tx, ty, 14)));
  }
  return [
    F('outerRing', ring(cx, cy, 440, 415)),
    F('midRing', ring(cx, cy, 300, 280)),
    ...regions,
    F('center', circle(cx, cy, 55)),
    I('centerDot', circle(cx, cy, 18)),
  ];
}

// ── 82. Mạn đà la ngôi sao ────────────────────────────────────────────────────
function kaleidoscopeStar(): Region[] {
  const cx = 500;
  const cy = 500;
  const rays: Region[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const p1: [number, number] = [cx + Math.cos(a - 0.09) * 120, cy + Math.sin(a - 0.09) * 120];
    const p2: [number, number] = [cx + Math.cos(a + 0.09) * 120, cy + Math.sin(a + 0.09) * 120];
    const tip: [number, number] = [cx + Math.cos(a) * 430, cy + Math.sin(a) * 430];
    rays.push(F(`ray${i}`, polygon([p1, tip, p2])));
  }
  const gems: Region[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6 + Math.PI / 12;
    const r = 260;
    gems.push(F(`gem${i}`, star(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 34, 15, 5)));
  }
  const innerPetals: Region[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    innerPetals.push(F(`ip${i}`, petalAt(cx, cy, a, 75, 32)));
  }
  return [
    ...rays,
    F('ring1', ring(cx, cy, 150, 128)),
    ...gems,
    ...innerPetals,
    F('center', star(cx, cy, 60, 26, 8)),
  ];
}

// ── 83. Thành phố về đêm ──────────────────────────────────────────────────────
function cityNight(): Region[] {
  const buildings = [
    { x: 40, w: 150, h: 520 },
    { x: 200, w: 110, h: 640 },
    { x: 320, w: 170, h: 460 },
    { x: 500, w: 130, h: 700 },
    { x: 640, w: 150, h: 560 },
    { x: 800, w: 140, h: 620 },
  ];
  const groundY = 900;
  const regions: Region[] = [F('moon', circle(870, 150, 65))];
  const starPts: [number, number][] = [
    [110, 110], [280, 80], [460, 140], [620, 70], [80, 260], [960, 220],
  ];
  starPts.forEach(([x, y], i) => regions.push(F(`star${i}`, star(x, y, 18, 8, 5))));
  buildings.forEach((b, bi) => {
    const y = groundY - b.h;
    regions.push(F(`building${bi}`, roundRect(b.x, y, b.w, b.h, 6)));
    const cols = Math.min(4, Math.max(2, Math.round(b.w / 50)));
    const rows = Math.min(7, Math.max(4, Math.round(b.h / 110)));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wx = b.x + 14 + c * ((b.w - 28) / cols);
        const wy = y + 24 + r * ((b.h - 48) / rows);
        regions.push(F(`win${bi}_${r}_${c}`, roundRect(wx, wy, 20, 24, 3)));
      }
    }
  });
  regions.push(L('ground', line(0, groundY, 1000, groundY)));
  return regions;
}

// ── 84. Rạn san hô ────────────────────────────────────────────────────────────
function coralReef(): Region[] {
  const fishAt = (p: string, x: number, y: number, s: number, flip = false): Region[] => [
    shape(`${p}Tail`, place('M 70 0 L 125 -45 Q 105 0 125 45 Z', x, y, s, flip)),
    shape(`${p}Body`, place('M -100 0 C -60 -75 40 -75 85 0 C 40 75 -60 75 -100 0 Z', x, y, s, flip)),
    lines(`${p}Lines`, place('M -35 -52 Q -5 0 -35 52 M 25 -42 Q 45 0 25 42', x, y, s, flip)),
    I(`${p}Eye`, circle(x + (flip ? 62 : -62) * s, y - 10 * s, 8 * s)),
  ];
  return [
    ...fishAt('big', 480, 330, 1.9),
    ...fishAt('a', 180, 180, 0.75, true),
    ...fishAt('b', 830, 190, 0.8),
    ...fishAt('c', 850, 480, 0.75),
    ...fishAt('d', 170, 470, 0.7, true),
    shape('coralA', 'M 170 940 L 175 760 C 100 750 80 690 90 640 C 95 610 135 610 135 645 C 135 680 150 700 178 705 L 180 610 C 180 570 230 570 230 610 L 232 670 C 260 660 268 640 265 610 C 265 575 310 575 310 610 C 312 680 280 720 232 730 L 235 940 Z'),
    shape('coralB', 'M 720 940 L 725 740 C 680 720 670 670 675 630 C 680 600 718 600 718 632 C 718 660 725 675 735 680 L 745 590 C 750 555 795 560 792 595 L 785 700 C 820 690 832 660 832 630 C 835 600 875 600 875 632 C 875 700 840 745 785 755 L 785 940 Z'),
    shape('weedA', 'M 395 890 C 340 810 430 750 385 660 C 440 700 470 780 430 890 Z'),
    shape('weedB', 'M 590 890 C 540 830 620 770 590 690 C 650 730 670 810 630 890 Z'),
    shape('sand', 'M 0 860 Q 250 800 500 860 T 1000 850 L 1000 1000 L 0 1000 Z'),
    F('starfish', star(340, 925, 55, 27)),
    I('starEyeL', circle(330, 920, 5)),
    I('starEyeR', circle(350, 920, 5)),
    shape('clam', 'M 560 955 C 500 860 640 820 690 880 C 725 920 690 955 650 960 Z'),
    lines('clamLines', 'M 605 957 L 565 895 M 605 957 L 615 865 M 605 957 L 670 880'),
    ...[[90, 330, 24], [120, 270, 15], [670, 120, 26], [640, 65, 16], [380, 90, 22], [930, 340, 18]].map(([x, y, r], i) => F(`bubble${i}`, circle(x, y, r))),
  ];
}

// ── 85. Khu rừng cổ tích ──────────────────────────────────────────────────────
function enchantedForest(): Region[] {
  const mushroomAt = (p: string, x: number, y: number, s: number): Region[] => [
    shape(`${p}Stem`, place('M -22 0 L -28 70 Q 0 82 28 70 L 22 0 Z', x, y, s)),
    shape(`${p}Cap`, place('M -80 5 C -75 -85 75 -85 80 5 Q 0 25 -80 5 Z', x, y, s)),
    F(`${p}DotA`, circle(x - 28 * s, y - 28 * s, 13 * s)),
    F(`${p}DotB`, circle(x + 26 * s, y - 32 * s, 16 * s)),
  ];
  return [
    F('moon', circle(500, 160, 85)),
    ...[[330, 90], [680, 110], [400, 270], [610, 290]].map(([x, y], i) => F(`star${i}`, star(x, y, 28, 13))),
    shape('hill', 'M 0 640 Q 500 520 1000 640 L 1000 1000 L 0 1000 Z'),
    shape('path', 'M 625 582 C 640 700 480 860 420 1000 L 690 1000 C 690 860 730 700 690 588 Z'),
    ...both('trunk', 'M 95 480 C 110 650 100 760 50 850 L 290 850 C 230 760 220 650 230 480 Z'),
    ...twin('crown', 165, (x) => fluffy(x, 330, 125, 165, 10)),
    ...both('door', 'M 125 848 L 125 760 A 42 42 0 0 1 209 760 L 209 848 Z'),
    ...twin('knob', 192, (x) => circle(x, 790, 6)),
    ...twin('window', 165, (x) => circle(x, 610, 30)),
    bothLines('panes', 'M 165 580 L 165 640 M 135 610 L 195 610'),
    shape('fawnBody', 'M 420 700 C 420 650 480 640 540 655 C 545 620 540 590 545 570 L 590 580 C 600 640 600 690 580 730 L 585 840 L 555 840 L 545 750 L 460 750 L 455 840 L 425 840 L 425 740 C 415 730 415 715 420 700 Z'),
    shape('fawnEar', 'M 535 520 C 500 490 480 500 470 515 C 490 545 515 550 540 545 Z'),
    lines('fawnAntler', 'M 565 490 Q 550 450 525 440 M 555 465 Q 562 445 560 430 M 595 490 Q 605 450 630 440 M 602 465 Q 595 445 598 430'),
    shape('fawnHead', 'M 580 485 C 530 485 520 540 540 570 C 560 600 610 610 645 595 C 665 580 655 560 635 545 C 630 510 610 485 580 485 Z'),
    I('fawnEye', shinyEye(588, 535, 10)),
    I('fawnNose', circle(647, 582, 9)),
    ...[[460, 685], [495, 675], [490, 710]].map(([x, y], i) => F(`fawnSpot${i}`, circle(x, y, 9))),
    ...mushroomAt('mushA', 330, 890, 0.85),
    ...mushroomAt('mushB', 730, 880, 1),
    ...mushroomAt('mushC', 830, 930, 0.6),
    F('flowerA', fluffy(140, 930, 34, 34, 6)),
    F('flowerAMid', circle(140, 930, 16)),
    F('flowerB', fluffy(235, 940, 26, 26, 6)),
    F('flowerBMid', circle(235, 940, 12)),
  ];
}

// ── 86. Vòng quay ngựa gỗ ─────────────────────────────────────────────────────
function carousel(): Region[] {
  const horses: [number, number, number][] = [[205, 600, 0.95], [500, 560, 1.05], [795, 600, 0.95]];
  return [
    shape('flag', 'M 500 110 L 500 40 L 580 70 L 500 95 Z'),
    ...horses.map(([x], i) => F(`pole${i}`, roundRect(x - 9, 330, 18, 500, 4))),
    F('column', roundRect(320, 340, 40, 480, 6)),
    F('columnR', roundRect(640, 340, 40, 480, 6)),
    ...[0, 1, 2, 3, 4, 5].map((i) => {
      const x0 = 80 + i * 140;
      return shape(`roof${i}`, `M 500 110 Q ${500 + (x0 - 500) * 0.55} 190 ${x0} 320 L ${x0 + 140} 320 Q ${500 + (x0 + 140 - 500) * 0.55} 190 500 110 Z`);
    }),
    ...Array.from({ length: 10 }, (_, i) => shape(`scallop${i}`, `M ${80 + i * 84} 320 L ${164 + i * 84} 320 L ${164 + i * 84} 350 A 42 42 0 0 1 ${80 + i * 84} 350 Z`)),
    F('topBall', circle(500, 112, 22)),
    ...horses.flatMap(([x, y, s], i) => [
      shape(`tail${i}`, place('M -82 -8 C -125 -20 -140 20 -128 55 C -110 45 -105 15 -84 12 Z', x, y, s)),
      shape(`horse${i}`, place('M -80 -10 C -40 -32 10 -22 35 -27 C 40 -60 50 -90 80 -95 L 88 -118 L 100 -92 C 118 -82 128 -66 133 -52 C 128 -36 106 -38 92 -45 C 85 -20 90 5 77 25 L 100 62 L 82 76 L 55 40 L 32 82 L 14 70 L 28 32 L -40 32 L -58 82 L -78 72 L -66 32 L -96 68 L -113 55 L -90 20 Z', x, y, s)),
      shape(`mane${i}`, place('M 80 -95 C 48 -100 25 -70 30 -27 C 48 -35 66 -60 80 -95 Z', x, y, s)),
      shape(`saddle${i}`, place('M -32 -25 L 14 -24 L 10 14 L -26 14 Z', x, y, s)),
      I(`eye${i}`, circle(x + 99 * s, y - 70 * s, 5)),
    ]),
    shape('platform', 'M 70 790 L 930 790 L 930 850 L 70 850 Z'),
    ...Array.from({ length: 9 }, (_, i) => F(`light${i}`, circle(130 + i * 92.5, 820, 17))),
    shape('step', 'M 40 850 L 960 850 L 960 900 L 40 900 Z'),
  ];
}

// ── 87. Tàu cướp biển ─────────────────────────────────────────────────────────
function pirateShip(): Region[] {
  return [
    F('sun', circle(130, 140, 68)),
    F('cloud', cloud(850, 180, 200)),
    F('mastMid', roundRect(488, 90, 24, 560, 6)),
    F('mastL', roundRect(268, 220, 20, 420, 6)),
    F('mastR', roundRect(712, 220, 20, 420, 6)),
    shape('flag', 'M 512 90 Q 560 70 600 95 Q 630 110 660 95 L 660 155 Q 620 170 590 150 Q 555 135 512 150 Z'),
    shape('sailTop', 'M 400 180 L 600 180 Q 640 250 620 320 Q 500 290 380 320 Q 360 250 400 180 Z'),
    shape('sailMain', 'M 370 345 L 630 345 Q 680 450 650 560 Q 500 520 350 560 Q 320 450 370 345 Z'),
    shape('sailL', 'M 205 260 L 335 260 Q 350 400 325 530 Q 270 505 195 530 Q 170 390 205 260 Z'),
    shape('sailR', 'M 665 260 L 795 260 Q 830 390 805 530 Q 730 505 675 530 Q 650 400 665 260 Z'),
    F('skull', circle(500, 425, 48)),
    F('skullJaw', roundRect(475, 455, 50, 38, 10)),
    I('skullEyeL', circle(482, 425, 11)),
    I('skullEyeR', circle(518, 425, 11)),
    lines('sailLines', 'M 190 390 Q 265 370 341 390 M 659 390 Q 735 370 815 390 M 372 250 Q 500 225 628 250'),
    shape('sprit', 'M 830 640 L 960 540 L 970 560 L 850 680 Z'),
    shape('hull', 'M 90 560 L 230 560 L 240 640 L 770 640 L 790 600 L 890 600 C 880 730 830 840 760 860 L 260 860 C 160 840 100 700 90 560 Z'),
    lines('planks', 'M 105 650 L 240 650 M 122 720 Q 500 745 855 720 M 165 795 Q 500 815 815 795'),
    ...[330, 440, 550, 660].map((x, i) => F(`port${i}`, circle(x, 685, 26))),
    F('cabinWin', roundRect(140, 590, 55, 40, 8)),
    shape('seaBack', 'M 0 860 Q 60 810 120 860 T 240 860 T 360 860 T 480 860 T 600 860 T 720 860 T 840 860 T 1000 850 L 1000 1000 L 0 1000 Z'),
    shape('seaFront', 'M 0 930 Q 70 885 140 930 T 280 930 T 420 930 T 560 930 T 700 930 T 840 930 T 1000 920 L 1000 1000 L 0 1000 Z'),
    L('gullA', bird(270, 130, 34)),
    L('gullB', bird(350, 90, 24)),
  ];
}

// ── 88. Vườn bướm ─────────────────────────────────────────────────────────────
function butterflyGarden(): Region[] {
  const butterflyAt = (p: string, x: number, y: number, s: number): Region[] => {
    const up = 'M -8 -10 C -40 -110 -150 -130 -160 -60 C -165 0 -90 25 -8 15 Z';
    const low = 'M -8 15 C -80 15 -125 60 -100 100 C -70 130 -20 90 -8 35 Z';
    return [
      ...[false, true].flatMap((flip, k) => [
        shape(`${p}Low${k}`, place(low, x, y, s, flip)),
        shape(`${p}Up${k}`, place(up, x, y, s, flip)),
        F(`${p}SpotA${k}`, circle(x + (flip ? 1 : -1) * 105 * s, y - 52 * s, 24 * s)),
        F(`${p}SpotB${k}`, circle(x + (flip ? 1 : -1) * 68 * s, y + 68 * s, 16 * s)),
      ]),
      lines(`${p}Ant`, place('M -4 -45 Q -15 -85 -38 -95 M 4 -45 Q 15 -85 38 -95', x, y, s)),
      F(`${p}Body`, ellipse(x, y + 12 * s, 13 * s, 62 * s)),
    ];
  };
  const flowers: [number, number, number][] = [[130, 720, 58], [320, 640, 68], [510, 730, 62], [700, 640, 68], [880, 720, 58]];
  return [
    F('sun', circle(500, 110, 62)),
    ...butterflyAt('a', 230, 230, 1.15),
    ...butterflyAt('b', 775, 230, 1.1),
    ...butterflyAt('c', 500, 455, 0.8),
    ...flowers.flatMap(([x, y, r], i) => [
      lines(`stem${i}`, `M ${x} ${y} L ${x} 920`),
      shape(`leafA${i}`, `M ${x} 880 C ${x - 60} 880 ${x - 75} 840 ${x - 75} 815 C ${x - 30} 815 ${x} 840 ${x} 880 Z`),
      shape(`leafB${i}`, `M ${x} 860 C ${x + 60} 860 ${x + 75} 820 ${x + 75} 795 C ${x + 30} 795 ${x} 820 ${x} 860 Z`),
      F(`flower${i}`, fluffy(x, y, r, r, i % 2 ? 8 : 6)),
      F(`mid${i}`, circle(x, y, r * 0.45)),
    ]),
    shape('ground', 'M 0 900 Q 250 870 500 900 T 1000 895 L 1000 1000 L 0 1000 Z'),
  ];
}

// ── 89. Du hành vũ trụ ────────────────────────────────────────────────────────
function spaceExplorer(): Region[] {
  return [
    ...[[90, 90], [330, 70], [560, 120], [930, 420], [70, 480], [420, 230], [640, 60]].map(([x, y], i) => F(`star${i}`, star(x, y, 28, 13))),
    F('ringBack', oval(200, 260, 155, 38, -18)),
    F('saturn', circle(200, 260, 95)),
    shape('ringFront', 'M 52 308 C 20 345 120 345 215 312 C 310 280 370 225 347 212 C 365 245 280 275 205 297 C 130 320 60 325 52 308 Z'),
    F('moonB', circle(850, 200, 90)),
    F('craterA', circle(820, 170, 22)),
    F('craterB', circle(880, 220, 28)),
    F('craterC', circle(830, 250, 14)),
    shape('flame', 'M 610 640 C 600 720 640 740 665 800 C 690 740 730 720 720 640 Z'),
    shape('flameIn', 'M 638 640 C 635 690 655 700 665 735 C 675 700 695 690 692 640 Z'),
    ...[false, true].map((flip, k) => shape(`fin${k}`, place('M -85 95 C -160 140 -165 200 -155 255 L -70 210 Z', 665, 420, 1, flip))),
    shape('rocket', 'M 665 170 C 570 260 560 480 600 640 L 730 640 C 770 480 760 260 665 170 Z'),
    lines('rocketLines', 'M 604 280 Q 665 300 726 280 M 584 570 Q 665 590 746 570'),
    F('window', circle(665, 400, 58)),
    F('windowIn', circle(665, 400, 38)),
    shape('ground', 'M 0 860 Q 250 790 500 850 T 1000 830 L 1000 1000 L 0 1000 Z'),
    ...[[560, 920, 50, 18], [820, 900, 65, 22], [120, 940, 60, 20]].map(([x, y, a, b], i) => F(`pit${i}`, ellipse(x, y, a, b))),
    F('pack', roundRect(205, 640, 210, 170, 30)),
    ...[270, 350].map((x, i) => F(`leg${i}`, roundRect(x - 35, 780, 70, 110, 26))),
    shape('armL', 'M 250 660 C 180 670 150 730 165 770 C 185 800 220 790 225 765 L 265 730 Z'),
    shape('armR', 'M 370 660 C 430 650 450 610 445 570 C 455 540 505 545 500 580 C 500 660 450 720 370 730 Z'),
    F('suit', roundRect(240, 635, 140, 180, 40)),
    F('badge', roundRect(270, 710, 80, 45, 10)),
    F('helmet', circle(310, 540, 125)),
    F('visor', ellipse(310, 545, 92, 82)),
    ...eyes(310, 540, 36, 13),
    smile(310, 565, 20),
  ];
}

// ── 90. Nhà bánh gừng ─────────────────────────────────────────────────────────
function gingerbreadHouse(): Region[] {
  return [
    shape('chimney', 'M 660 170 L 745 170 L 745 400 L 660 320 Z'),
    F('chimneySnow', roundRect(645, 145, 115, 45, 22)),
    shape('wall', 'M 220 470 L 500 210 L 780 470 L 780 880 L 220 880 Z'),
    shape('roof', 'M 500 130 L 130 460 C 100 490 130 530 165 510 Q 185 560 225 510 Q 245 520 270 450 L 500 245 L 730 450 Q 755 520 775 510 Q 815 560 835 510 C 870 530 900 490 870 460 Z'),
    ...[[410, 270], [320, 350], [230, 430]].flatMap(([x, y], i) => twin(`candy${i}`, x, (cx) => circle(cx, y, 26))),
    F('candyTop', circle(500, 190, 28)),
    F('heart', heart(500, 380, 60)),
    shape('door', 'M 410 880 L 410 680 A 90 90 0 0 1 590 680 L 590 880 Z'),
    shape('doorIn', 'M 435 880 L 435 685 A 65 65 0 0 1 565 685 L 565 880 Z'),
    I('knob', circle(545, 780, 10)),
    ...twin('win', 315, (x) => roundRect(x - 55, 570, 110, 110, 18)),
    bothLines('panes', 'M 315 570 L 315 680 M 260 625 L 370 625'),
    ...both('sill', 'M 245 675 L 385 675 Q 390 710 365 705 Q 350 730 330 705 Q 315 730 298 705 Q 280 730 265 705 Q 240 710 245 675 Z'),
    ...both('cane', 'M 120 880 L 120 660 C 120 570 240 570 240 660 L 200 660 C 200 620 160 620 160 660 L 160 880 Z'),
    bothLines('caneStripes', 'M 120 840 L 160 810 M 120 770 L 160 740 M 120 700 L 160 670 M 140 612 L 168 638 M 205 602 L 195 636'),
    ...twin('gumA', 310, (x) => fromSvg(`M ${x - 38} 880 C ${x - 38} 800 ${x + 38} 800 ${x + 38} 880 Z`)),
    shape('snow', 'M 40 880 Q 270 850 500 880 T 960 880 L 960 950 L 40 950 Z'),
    ...twin('sparkle', 110, (x) => sparkle(x, 200, 45)),
  ];
}

// ── 91. Con rồng ──────────────────────────────────────────────────────────────
function dragon(): Region[] {
  return [
    shape('tail', 'M 640 860 C 800 890 910 800 900 680 C 895 640 880 620 865 600 L 830 640 C 850 720 780 780 660 760 Z'),
    shape('tailTip', 'M 870 520 L 925 620 L 865 605 L 810 645 Z'),
    ...both('wing', 'M 370 640 C 300 560 190 500 70 510 C 100 550 105 590 95 630 C 140 620 175 640 185 680 C 225 665 260 680 280 720 C 310 700 350 700 375 720 Z'),
    bothLines('wingLines', 'M 370 650 Q 230 580 95 630 M 372 680 Q 270 640 185 680'),
    ...sitting(),
    lines('bellyLines', 'M 415 690 Q 500 715 585 690 M 402 750 Q 500 778 598 750 M 415 810 Q 500 835 585 810'),
    ...both('horn', 'M 370 210 C 330 170 320 110 340 65 C 385 90 430 130 440 180 Z'),
    ...both('ear', 'M 290 340 C 220 280 160 280 130 300 C 140 370 200 430 285 420 Z'),
    F('spikeA', petalAt(500, 215, -Math.PI / 2, 130, 60)),
    shape('head', 'M 500 170 C 350 170 270 260 275 370 C 280 420 300 440 305 470 C 310 550 400 585 500 585 C 600 585 690 550 695 470 C 700 440 720 420 725 370 C 730 260 650 170 500 170 Z'),
    ...eyes(500, 350, 115, 34),
    I('nostrilL', ellipse(455, 445, 10, 14)),
    I('nostrilR', ellipse(545, 445, 10, 14)),
    lines('smile', 'M 385 490 Q 500 565 615 490'),
    ...both('fang', 'M 420 512 L 432 548 L 452 524 Z'),
    ...twin('cheek', 340, (x) => ellipse(x, 445, 28, 19)),
    ...twin('scale', 465, (x) => circle(x, 235, 15)),
    F('scaleMid', circle(500, 270, 17)),
  ];
}

// ── 92. Chim phượng hoàng ─────────────────────────────────────────────────────
function phoenix(): Region[] {
  const tail = [-52, -26, 0, 26, 52];
  return [
    ...tail.flatMap((deg, i) => {
      const a = ((90 - deg) * Math.PI) / 180;
      const [x, y] = [500 + Math.cos(a) * 330, 560 + Math.sin(a) * 330];
      return [
        F(`tail${i}`, petalAt(500, 560, a, 390, 120)),
        F(`tailEye${i}`, circle(500 + (x - 500) * 0.72, 560 + (y - 560) * 0.72, 26)),
        F(`tailDot${i}`, circle(500 + (x - 500) * 0.72, 560 + (y - 560) * 0.72, 11)),
      ];
    }),
    ...both('wing', 'M 440 400 C 360 300 210 270 80 130 C 50 230 70 300 100 340 C 80 345 70 345 60 340 C 75 410 120 450 165 465 C 150 475 140 478 125 478 C 160 540 220 560 265 560 C 260 575 250 585 240 590 C 310 630 420 610 455 530 Z'),
    bothLines('wingLines', 'M 100 340 Q 210 390 330 400 M 165 465 Q 260 480 360 465 M 265 560 Q 340 550 400 520'),
    shape('body', 'M 500 330 C 420 370 390 470 410 560 C 430 640 470 670 500 690 C 530 670 570 640 590 560 C 610 470 580 370 500 330 Z'),
    lines('chest', 'M 440 480 Q 470 515 500 480 Q 530 515 560 480 M 440 540 Q 470 575 500 540 Q 530 575 560 540 M 470 600 Q 500 632 530 600'),
    shape('crest', 'M 440 215 C 400 170 395 120 415 80 C 435 110 455 130 465 150 C 465 100 480 60 510 35 C 520 80 530 110 530 145 C 545 120 565 105 595 95 C 600 140 590 180 560 215 Z'),
    F('head', circle(500, 280, 98)),
    ...eyes(500, 270, 42, 17),
    shape('beak', 'M 472 300 Q 500 282 528 300 L 500 348 Z'),
    ...twin('cheek', 435, (x) => ellipse(x, 312, 16, 11)),
    ...twin('sparkle', 150, (x) => sparkle(x, 760, 45)),
    ...twin('sparkleB', 270, (x) => sparkle(x, 140, 34)),
  ];
}

// ── 93. Vòng đu quay ──────────────────────────────────────────────────────────
function ferrisWheel(): Region[] {
  const cx = 500;
  const cy = 460;
  const r = 380;
  const regions: Region[] = [F('rimOuter', ring(cx, cy, r, r - 26))];
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    regions.push(L(`spoke${i}`, line(cx, cy, cx + Math.cos(a) * (r - 26), cy + Math.sin(a) * (r - 26))));
  }
  regions.push(F('hub', circle(cx, cy, 34)));
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const gx = cx + Math.cos(a) * r;
    const gy = cy + Math.sin(a) * r;
    regions.push(F(`gondola${i}`, roundRect(gx - 26, gy - 20, 52, 40, 8)));
    regions.push(L(`gondolaHang${i}`, line(gx, gy - 20, cx + Math.cos(a) * (r - 26), cy + Math.sin(a) * (r - 26))));
  }
  regions.push(
    F('legL', polygon([[cx - 150, cy + 400], [cx, cy], [cx - 30, cy + 400]])),
    F('legR', polygon([[cx + 150, cy + 400], [cx, cy], [cx + 30, cy + 400]])),
    F('ticketBooth', roundRect(cx - 60, cy + 320, 120, 90, 10)),
    F('boothRoof', polygon([[cx - 70, cy + 320], [cx, cy + 280], [cx + 70, cy + 320]])),
    L('ground', line(60, cy + 410, 940, cy + 410)),
  );
  return regions;
}

// ── 94. Cánh đồng hoa ─────────────────────────────────────────────────────────
function flowerMeadow(): Region[] {
  const tulip = (p: string, x: number, y: number): Region[] => [
    shape(`${p}Cup`, `M ${x - 48} ${y - 45} L ${x - 24} ${y - 15} L ${x} ${y - 58} L ${x + 24} ${y - 15} L ${x + 48} ${y - 45} C ${x + 58} ${y + 30} ${x + 30} ${y + 55} ${x} ${y + 55} C ${x - 30} ${y + 55} ${x - 58} ${y + 30} ${x - 48} ${y - 45} Z`),
  ];
  const daisy = (p: string, x: number, y: number): Region[] => [
    ...Array.from({ length: 8 }, (_, k) => F(`${p}Petal${k}`, oval(x + Math.cos((k * Math.PI) / 4) * 48, y + Math.sin((k * Math.PI) / 4) * 48, 32, 17, k * 45))),
    F(`${p}Mid`, circle(x, y, 28)),
  ];
  const spots: [number, number, 't' | 'd' | 'r'][] = [[110, 560, 't'], [270, 460, 'd'], [430, 580, 'r'], [590, 450, 'd'], [750, 570, 't'], [900, 470, 'r'], [190, 740, 'r'], [350, 760, 't'], [510, 760, 'd'], [680, 760, 'r'], [850, 740, 'd']];
  return [
    F('sun', circle(830, 160, 88)),
    lines('rays', 'M 830 45 L 830 20 M 830 275 L 830 305 M 715 160 L 685 160 M 945 160 L 975 160 M 749 79 L 728 58 M 911 241 L 932 262 M 749 241 L 728 262 M 911 79 L 932 58'),
    F('cloudA', cloud(200, 190, 230)),
    F('cloudB', cloud(520, 270, 170)),
    ...spots.flatMap(([x, y], i) => [
      lines(`stem${i}`, `M ${x} ${y} L ${x} 930`),
      shape(`leaf${i}`, `M ${x} ${y + 170} C ${x - 50} ${y + 165} ${x - 58} ${y + 130} ${x - 56} ${y + 105} C ${x - 20} ${y + 110} ${x} ${y + 135} ${x} ${y + 170} Z`),
    ]),
    ...spots.flatMap(([x, y, k], i) =>
      k === 't' ? tulip(`f${i}`, x, y) : k === 'd' ? daisy(`f${i}`, x, y) : [F(`f${i}`, fluffy(x, y, 50, 50, 7)), F(`f${i}Mid`, circle(x, y, 25))],
    ),
    shape('ground', 'M 0 910 Q 250 880 500 910 T 1000 905 L 1000 1000 L 0 1000 Z'),
    F('beeWingA', oval(385, 335, 20, 32, -20)),
    F('beeWingB', oval(420, 335, 20, 32, 20)),
    F('beeBody', ellipse(405, 375, 46, 30)),
    lines('beeStripes', 'M 395 346 Q 385 375 395 404 M 418 347 Q 408 375 418 403'),
    I('beeEye', circle(436, 370, 5)),
  ];
}

// ── 95. Rạp xiếc ──────────────────────────────────────────────────────────────
function circusTent(): Region[] {
  const cx = 500;
  const apexY = 120;
  const baseY = 720;
  const baseHalfW = 420;
  const regions: Region[] = [];
  const stripes = 10;
  for (let i = 0; i < stripes; i++) {
    const t0 = i / stripes;
    const t1 = (i + 1) / stripes;
    const x0 = cx - baseHalfW + t0 * baseHalfW * 2;
    const x1 = cx - baseHalfW + t1 * baseHalfW * 2;
    regions.push(F(`stripe${i}`, polygon([[cx, apexY], [x0, baseY], [x1, baseY]])));
  }
  const scallops = 12;
  for (let i = 0; i < scallops; i++) {
    const x0 = cx - baseHalfW + (i / scallops) * baseHalfW * 2;
    const x1 = cx - baseHalfW + ((i + 1) / scallops) * baseHalfW * 2;
    const mx = (x0 + x1) / 2;
    regions.push(F(`scallop${i}`, fromSvg(`M ${x0} ${baseY} Q ${mx} ${baseY + 46} ${x1} ${baseY} Z`)));
  }
  regions.push(
    F('poleTop', polygon([[cx - 8, apexY], [cx + 8, apexY], [cx, apexY - 60]])),
    F('flag', polygon([[cx, apexY - 60], [cx + 70, apexY - 40], [cx, apexY - 20]])),
    F('entrance', fromSvg(`M ${cx - 90} ${baseY} L ${cx - 60} ${apexY + 180} L ${cx + 60} ${apexY + 180} L ${cx + 90} ${baseY} Z`)),
    L('entranceLine', line(cx, apexY + 180, cx, baseY)),
  );
  const balloons: [number, number][] = [[100, 500], [160, 440], [850, 480], [900, 420], [60, 650], [940, 620]];
  balloons.forEach(([x, y], i) => {
    regions.push(F(`balloon${i}`, ellipse(x, y, 34, 42)));
    regions.push(L(`balloonString${i}`, fromSvg(`M ${x} ${y + 42} Q ${x + 10} ${y + 70} ${x} ${y + 90}`)));
  });
  regions.push(L('ground', line(30, baseY + 46, 970, baseY + 46)));
  return regions;
}

// ── 96. Pháo hoa đêm hội ──────────────────────────────────────────────────────
function fireworksNight(): Region[] {
  const regions: Region[] = [];
  const buildings = [
    { x: 0, w: 120, h: 220 }, { x: 120, w: 90, h: 300 }, { x: 210, w: 110, h: 180 },
    { x: 320, w: 100, h: 260 }, { x: 420, w: 130, h: 200 }, { x: 550, w: 90, h: 320 },
    { x: 640, w: 120, h: 220 }, { x: 760, w: 100, h: 280 }, { x: 860, w: 140, h: 200 },
  ];
  buildings.forEach((b, i) => regions.push(F(`bldg${i}`, roundRect(b.x, 1000 - b.h, b.w, b.h, 4))));
  buildings.forEach((b, i) => {
    for (let y = 1025 - b.h; y < 960; y += 60) {
      for (const x of [b.x + b.w * 0.3, b.x + b.w * 0.7]) {
        regions.push(F(`win${i}_${x}_${y}`, roundRect(x - 12, y, 24, 30, 4)));
      }
    }
  });
  const burstAt = (cx: number, cy: number, r: number, p: string) => {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const tx = cx + Math.cos(a) * r;
      const ty = cy + Math.sin(a) * r;
      regions.push(L(`${p}Ray${i}`, line(cx, cy, tx, ty)));
      regions.push(F(`${p}Dot${i}`, circle(tx, ty, 8)));
    }
    regions.push(I(`${p}Core`, circle(cx, cy, 10)));
  };
  burstAt(250, 240, 120, 'burstA');
  burstAt(650, 180, 100, 'burstB');
  burstAt(500, 400, 80, 'burstC');
  const starPts: [number, number][] = [[80, 100], [920, 120], [50, 350], [960, 300], [150, 500]];
  starPts.forEach(([x, y], i) => regions.push(F(`star${i}`, star(x, y, 12, 5, 5))));
  return regions;
}

// ── 97. Quả cầu tuyết ─────────────────────────────────────────────────────────
function snowGlobe(): Region[] {
  const cx = 500;
  const cy = 420;
  const r = 340;
  const regions: Region[] = [
    F('dome', circle(cx, cy, r)),
    L('domeShine', fromSvg(`M ${cx - r * 0.5} ${cy - r * 0.5} Q ${cx - r * 0.65} ${cy - r * 0.2} ${cx - r * 0.55} ${cy}`)),
    F('groundInside', bowl(cx, cy + r * 0.55, r * 0.9, r * 0.35)),
    F('house', roundRect(cx - 90, cy + 40, 120, 100, 6)),
    F('houseRoof', polygon([[cx - 100, cy + 40], [cx - 30, cy - 20], [cx + 40, cy + 40]])),
    F('houseDoor', roundRect(cx - 55, cy + 90, 30, 50, 6)),
    F('houseWin', roundRect(cx - 5, cy + 70, 30, 30, 4)),
    F('treeLeaf1', polygon([[cx + 100, cy + 110], [cx + 150, cy + 10], [cx + 200, cy + 110]])),
    F('treeLeaf2', polygon([[cx + 110, cy + 60], [cx + 150, cy - 30], [cx + 190, cy + 60]])),
    F('treeTrunk', roundRect(cx + 138, cy + 110, 24, 30, 4)),
    F('snowBottom', circle(cx - 160, cy + 130, 40)),
    F('snowTop', circle(cx - 160, cy + 70, 26)),
    I('snowEyeL', circle(cx - 168, cy + 64, 3)),
    I('snowEyeR', circle(cx - 152, cy + 64, 3)),
    F('snowHat', roundRect(cx - 178, cy + 32, 36, 16, 3)),
  ];
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI * 2) / 10;
    const fr = 120 + (i % 3) * 60;
    const x = cx + Math.cos(a) * fr;
    const y = cy - 60 + Math.sin(a) * fr * 0.6;
    regions.push(
      L(
        `flake${i}`,
        fromSvg(
          `M ${x - 10} ${y} L ${x + 10} ${y} M ${x} ${y - 10} L ${x} ${y + 10} ` +
            `M ${x - 7} ${y - 7} L ${x + 7} ${y + 7} M ${x - 7} ${y + 7} L ${x + 7} ${y - 7}`,
        ),
      ),
    );
  }
  regions.push(F('base', roundRect(cx - 200, cy + r - 20, 400, 120, 24)));
  for (let i = 0; i < 8; i++) {
    regions.push(F(`gem${i}`, circle(cx - 160 + i * 46, cy + r + 40, 14)));
  }
  return regions;
}

// ── 98. Bắt mộng ──────────────────────────────────────────────────────────────
function dreamcatcher(): Region[] {
  const cx = 500;
  const cy = 320;
  const r = 260;
  const regions: Region[] = [F('ringOuter', ring(cx, cy, r, r - 24))];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    regions.push(F(`bead${i}`, circle(cx + Math.cos(a) * (r - 12), cy + Math.sin(a) * (r - 12), 10)));
  }
  const webPts = 12;
  const innerR = r - 40;
  const pts: [number, number][] = Array.from({ length: webPts }, (_, i) => {
    const a = (i * Math.PI * 2) / webPts;
    return [cx + Math.cos(a) * innerR, cy + Math.sin(a) * innerR];
  });
  for (let i = 0; i < webPts; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 5) % webPts];
    regions.push(L(`web${i}`, line(x1, y1, x2, y2)));
  }
  regions.push(F('webCenter', circle(cx, cy, 26)));
  const strings = [-140, -60, 0, 60, 140];
  strings.forEach((dx, i) => {
    const x = cx + dx;
    const y0 = cy + r;
    const y1 = y0 + 160 + Math.abs(dx) * 0.4;
    regions.push(
      L(`string${i}`, line(x, y0, x, y1)),
      F(`bead2_${i}`, circle(x, y0 + 30, 10)),
      F(`feather${i}`, drop(x, y1 + 50, 26, 60)),
      L(`featherVein${i}`, line(x, y1 + 10, x, y1 + 100)),
    );
  });
  return regions;
}

// ── 99. Nhà búp bê ────────────────────────────────────────────────────────────
function dollhouse(): Region[] {
  return [
    shape('chimney', 'M 690 90 L 770 90 L 770 260 L 690 200 Z'),
    shape('roof', 'M 500 50 L 930 330 L 70 330 Z'),
    F('attic', circle(500, 215, 62)),
    lines('atticPanes', 'M 500 153 L 500 277 M 438 215 L 562 215'),
    F('roomA', roundRect(110, 330, 390, 280, 2)),
    F('roomB', roundRect(500, 330, 390, 280, 2)),
    F('roomC', roundRect(110, 610, 390, 300, 2)),
    F('roomD', roundRect(500, 610, 390, 300, 2)),
    // bedroom
    F('winA', roundRect(345, 365, 110, 95, 12)),
    lines('winAPanes', 'M 400 365 L 400 460 M 345 412 L 455 412'),
    F('headboard', roundRect(140, 430, 40, 165, 14)),
    F('pillow', roundRect(180, 490, 90, 45, 20)),
    F('blanket', roundRect(178, 520, 270, 60, 18)),
    F('blanketHeart', heart(330, 550, 20)),
    // playroom
    F('teddyEarL', circle(588, 460, 18)),
    F('teddyEarR', circle(642, 460, 18)),
    F('teddyBody', ellipse(615, 562, 46, 44)),
    F('teddyHead', circle(615, 490, 42)),
    I('teddyEyeL', circle(601, 485, 5)),
    I('teddyEyeR', circle(629, 485, 5)),
    smile(615, 500, 12, 'teddySmile'),
    F('blockA', roundRect(700, 545, 60, 60, 6)),
    F('blockB', roundRect(765, 545, 60, 60, 6)),
    F('blockC', roundRect(732, 482, 60, 60, 6)),
    F('blockStar', star(762, 514, 19, 9)),
    F('ball', circle(850, 575, 28)),
    F('picture', roundRect(690, 365, 130, 80, 8)),
    F('pictureHeart', heart(755, 405, 24)),
    // living room
    F('lampShade', fromSvg('M 150 690 L 220 690 L 240 760 L 130 760 Z')),
    lines('lampPole', 'M 185 760 L 185 895 M 155 895 L 215 895'),
    F('sofaBack', roundRect(270, 745, 200, 110, 28)),
    F('sofaSeat', roundRect(285, 810, 170, 60, 14)),
    F('sofaArmL', roundRect(250, 790, 42, 95, 18)),
    F('sofaArmR', roundRect(448, 790, 42, 95, 18)),
    F('frame', roundRect(310, 640, 110, 75, 8)),
    // kitchen
    F('door', fromSvg('M 535 910 L 535 740 A 55 55 0 0 1 645 740 L 645 910 Z')),
    I('knob', circle(626, 815, 7)),
    F('oven', roundRect(690, 770, 170, 138, 10)),
    F('ovenWin', roundRect(715, 820, 120, 62, 10)),
    ...[725, 775, 825].map((x, i) => F(`dial${i}`, circle(x, 795, 11))),
    F('pot', roundRect(730, 715, 90, 55, 10)),
    F('potLid', fromSvg('M 722 715 C 730 680 820 680 828 715 Z')),
    F('shelf', roundRect(690, 645, 170, 18, 6)),
    lines('ground', 'M 40 912 L 960 912'),
  ];
}

// ── 100. Bể cá cảnh ───────────────────────────────────────────────────────────
function aquarium(): Region[] {
  const regions: Region[] = [
    F('tankFrame', roundRect(60, 100, 880, 760, 20)),
    F('waterLine', roundRect(80, 140, 840, 40, 6)),
    F('gravelBase', fromSvg('M 80 800 Q 300 760 500 800 T 920 800 L 920 840 L 80 840 Z')),
  ];
  for (let i = 0; i < 14; i++) {
    const x = 100 + i * 60;
    regions.push(F(`pebble${i}`, ellipse(x, 815 + (i % 3) * 6, 16, 10)));
  }
  regions.push(
    F('castleBase', roundRect(700, 660, 180, 140, 8)),
    F('castleTowerL', roundRect(690, 600, 50, 80, 4)),
    F('castleTowerR', roundRect(840, 600, 50, 80, 4)),
    F('castleRoofL', polygon([[685, 600], [715, 560], [745, 600]])),
    F('castleRoofR', polygon([[835, 600], [865, 560], [895, 600]])),
    F('castleDoor', fromSvg('M 760 800 L 760 740 Q 790 710 820 740 L 820 800 Z')),
    F('castleWinL', circle(715, 630, 12)),
    F('castleWinR', circle(865, 630, 12)),
  );
  const plantAt = (x: number, p: string, fronds: number) => {
    for (let i = 0; i < fronds; i++) {
      const t = i - (fronds - 1) / 2;
      regions.push(L(`${p}${i}`, fromSvg(`M ${x} 800 Q ${x + t * 22} 640 ${x + t * 10} 480`)));
    }
  };
  plantAt(150, 'plantA', 5);
  plantAt(600, 'plantB', 4);
  for (let i = 0; i < 10; i++) {
    const x = 480 + (i % 3) * 20 - 20;
    const y = 780 - i * 60;
    regions.push(F(`bubble${i}`, circle(x, y, 8 + (i % 3))));
  }
  const fishAt = (x: number, y: number, s: number, dir: number, p: string) => {
    regions.push(
      F(`${p}Body`, ellipse(x, y, s, s * 0.6)),
      F(`${p}Tail`, polygon([[x + dir * s, y], [x + dir * s * 1.7, y - s * 0.5], [x + dir * s * 1.7, y + s * 0.5]])),
      I(`${p}Eye`, circle(x - dir * s * 0.5, y - s * 0.15, s * 0.12)),
    );
  };
  fishAt(250, 260, 44, 1, 'fishA');
  fishAt(420, 360, 34, -1, 'fishB');
  fishAt(650, 240, 38, 1, 'fishC');
  fishAt(780, 400, 30, -1, 'fishD');
  return regions;
}

export const PAGES: ColoringPage[] = [
  { id: 'sun', title: 'Ông mặt trời', emoji: '☀️', build: sun },
  { id: 'flower', title: 'Bông hoa', emoji: '🌸', build: flower },
  { id: 'butterfly', title: 'Bươm bướm', emoji: '🦋', build: butterfly },
  { id: 'rainbow', title: 'Cầu vồng', emoji: '🌈', build: rainbow },
  { id: 'star', title: 'Ngôi sao', emoji: '⭐', build: starPage },
  { id: 'heart', title: 'Trái tim', emoji: '❤️', build: heartPage },
  { id: 'tree', title: 'Cây táo', emoji: '🌳', build: tree },
  { id: 'mushroom', title: 'Cây nấm', emoji: '🍄', build: mushroom },
  { id: 'house', title: 'Ngôi nhà', emoji: '🏠', build: house },
  { id: 'castle', title: 'Lâu đài', emoji: '🏰', build: castle },
  { id: 'princess', title: 'Công chúa', emoji: '👸', build: princess },
  { id: 'crown', title: 'Vương miện', emoji: '👑', build: crown },
  { id: 'cat', title: 'Chú mèo', emoji: '🐱', build: cat },
  { id: 'dog', title: 'Chú chó', emoji: '🐶', build: dog },
  { id: 'rabbit', title: 'Chú thỏ', emoji: '🐰', build: rabbit },
  { id: 'bear', title: 'Gấu bông', emoji: '🧸', build: bear },
  { id: 'fish', title: 'Chú cá', emoji: '🐟', build: fish },
  { id: 'whale', title: 'Cá voi', emoji: '🐳', build: whale },
  { id: 'turtle', title: 'Rùa con', emoji: '🐢', build: turtle },
  { id: 'duck', title: 'Vịt con', emoji: '🦆', build: duck },
  { id: 'owl', title: 'Cú mèo', emoji: '🦉', build: owl },
  { id: 'bee', title: 'Ong vàng', emoji: '🐝', build: bee },
  { id: 'ladybug', title: 'Bọ rùa', emoji: '🐞', build: ladybug },
  { id: 'snail', title: 'Ốc sên', emoji: '🐌', build: snail },
  { id: 'car', title: 'Ô tô', emoji: '🚗', build: car },
  { id: 'boat', title: 'Thuyền buồm', emoji: '⛵', build: boat },
  { id: 'rocket', title: 'Tên lửa', emoji: '🚀', build: rocket },
  { id: 'balloon', title: 'Bóng bay', emoji: '🎈', build: balloon },
  { id: 'iceCream', title: 'Kem ốc quế', emoji: '🍦', build: iceCream },
  { id: 'cupcake', title: 'Bánh cupcake', emoji: '🧁', build: cupcake },
  { id: 'elephant', title: 'Voi con', emoji: '🐘', build: elephant },
  { id: 'lion', title: 'Sư tử', emoji: '🦁', build: lion },
  { id: 'pig', title: 'Heo con', emoji: '🐷', build: pig },
  { id: 'frog', title: 'Ếch xanh', emoji: '🐸', build: frog },
  { id: 'penguin', title: 'Chim cánh cụt', emoji: '🐧', build: penguin },
  { id: 'chick', title: 'Gà con', emoji: '🐤', build: chick },
  { id: 'panda', title: 'Gấu trúc', emoji: '🐼', build: panda },
  { id: 'monkey', title: 'Khỉ con', emoji: '🐵', build: monkey },
  { id: 'cow', title: 'Bò sữa', emoji: '🐮', build: cow },
  { id: 'horse', title: 'Ngựa con', emoji: '🐴', build: horse },
  { id: 'octopus', title: 'Bạch tuộc', emoji: '🐙', build: octopus },
  { id: 'crab', title: 'Cua biển', emoji: '🦀', build: crab },
  { id: 'dolphin', title: 'Cá heo', emoji: '🐬', build: dolphin },
  { id: 'dino', title: 'Khủng long', emoji: '🦕', build: dino },
  { id: 'unicorn', title: 'Kỳ lân', emoji: '🦄', build: unicorn },
  { id: 'snowman', title: 'Người tuyết', emoji: '⛄', build: snowman },
  { id: 'ghost', title: 'Ma vui', emoji: '👻', build: ghost },
  { id: 'robot', title: 'Người máy', emoji: '🤖', build: robot },
  { id: 'train', title: 'Tàu hoả', emoji: '🚂', build: train },
  { id: 'airplane', title: 'Máy bay', emoji: '✈️', build: airplane },
  { id: 'bus', title: 'Xe buýt', emoji: '🚌', build: bus },
  { id: 'bicycle', title: 'Xe đạp', emoji: '🚲', build: bicycle },
  { id: 'kite', title: 'Cánh diều', emoji: '🪁', build: kite },
  { id: 'umbrella', title: 'Chiếc ô', emoji: '☂️', build: umbrella },
  { id: 'gift', title: 'Hộp quà', emoji: '🎁', build: gift },
  { id: 'cloud', title: 'Đám mây', emoji: '☁️', build: cloudPage },
  { id: 'moon', title: 'Mặt trăng', emoji: '🌙', build: moon },
  { id: 'apple', title: 'Quả táo', emoji: '🍎', build: apple },
  { id: 'watermelon', title: 'Dưa hấu', emoji: '🍉', build: watermelon },
  { id: 'donut', title: 'Bánh vòng', emoji: '🍩', build: donut },
  { id: 'fox', title: 'Cáo con', emoji: '🦊', build: fox },
  { id: 'deer', title: 'Nai con', emoji: '🦌', build: deer },
  { id: 'koala', title: 'Gấu koala', emoji: '🐨', build: koala },
  { id: 'hedgehog', title: 'Nhím con', emoji: '🦔', build: hedgehog },
  { id: 'sheep', title: 'Cừu con', emoji: '🐑', build: sheep },
  { id: 'hamster', title: 'Chuột hamster', emoji: '🐹', build: hamster },
  { id: 'squirrel', title: 'Sóc con', emoji: '🐿️', build: squirrel },
  { id: 'raccoon', title: 'Gấu mèo', emoji: '🦝', build: raccoon },
  { id: 'flamingo', title: 'Hồng hạc', emoji: '🦩', build: flamingo },
  { id: 'swan', title: 'Thiên nga', emoji: '🦢', build: swan },
  { id: 'peacock', title: 'Chim công', emoji: '🦚', build: peacock },
  { id: 'seahorse', title: 'Cá ngựa', emoji: '🌊', build: seahorse },
  { id: 'mermaid', title: 'Nàng tiên cá', emoji: '🧜‍♀️', build: mermaid },
  { id: 'fairy', title: 'Cô tiên', emoji: '🧚‍♀️', build: fairy },
  { id: 'ballerina', title: 'Vũ công ba lê', emoji: '🩰', build: ballerina },
  { id: 'kittyBow', title: 'Mèo nơ hồng', emoji: '🎀', build: kittyBow },
  { id: 'robotCat', title: 'Mèo máy', emoji: '🔔', build: robotCat },
  { id: 'angel', title: 'Thiên thần nhỏ', emoji: '😇', build: angel },
  { id: 'strawberry', title: 'Bé dâu tây', emoji: '🍓', build: strawberry },
  { id: 'chubbyCat', title: 'Mèo mập', emoji: '🐈', build: chubbyCat },
  { id: 'mandalaFlower', title: 'Mạn đà la hoa', emoji: '🌀', build: mandalaFlower },
  { id: 'kaleidoscopeStar', title: 'Mạn đà la ngôi sao', emoji: '💠', build: kaleidoscopeStar },
  { id: 'cityNight', title: 'Thành phố về đêm', emoji: '🌃', build: cityNight },
  { id: 'coralReef', title: 'Rạn san hô', emoji: '🐠', build: coralReef },
  { id: 'enchantedForest', title: 'Khu rừng cổ tích', emoji: '🌲', build: enchantedForest },
  { id: 'carousel', title: 'Vòng quay ngựa gỗ', emoji: '🎠', build: carousel },
  { id: 'pirateShip', title: 'Tàu cướp biển', emoji: '🏴‍☠️', build: pirateShip },
  { id: 'butterflyGarden', title: 'Vườn bướm', emoji: '🌻', build: butterflyGarden },
  { id: 'spaceExplorer', title: 'Du hành vũ trụ', emoji: '🪐', build: spaceExplorer },
  { id: 'gingerbreadHouse', title: 'Nhà bánh gừng', emoji: '🍬', build: gingerbreadHouse },
  { id: 'dragon', title: 'Con rồng', emoji: '🐉', build: dragon },
  { id: 'phoenix', title: 'Chim phượng hoàng', emoji: '🔥', build: phoenix },
  { id: 'ferrisWheel', title: 'Vòng đu quay', emoji: '🎡', build: ferrisWheel },
  { id: 'flowerMeadow', title: 'Cánh đồng hoa', emoji: '🌷', build: flowerMeadow },
  { id: 'circusTent', title: 'Rạp xiếc', emoji: '🎪', build: circusTent },
  { id: 'fireworksNight', title: 'Pháo hoa đêm hội', emoji: '🎆', build: fireworksNight },
  { id: 'snowGlobe', title: 'Quả cầu tuyết', emoji: '🔮', build: snowGlobe },
  { id: 'dreamcatcher', title: 'Bắt mộng', emoji: '🪶', build: dreamcatcher },
  { id: 'dollhouse', title: 'Nhà búp bê', emoji: '🏡', build: dollhouse },
  { id: 'aquarium', title: 'Bể cá cảnh', emoji: '🐡', build: aquarium },
  ...MORE_PAGES,
];
