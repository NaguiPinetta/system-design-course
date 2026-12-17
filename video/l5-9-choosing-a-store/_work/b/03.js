// Scene s03: milk to the fridge door (every day), flour to the cupboard (keeps, big scoops); the answer comes
// from the food.
const K = S.K;
// milk -> fridge door
const mk = A('Milk');
K.milk(140, 470, 1.1, mk - 0.3);
WB.arrow(205, 380, 350, 380, A('goes', 0) - 0.1, 0.35, { w: 6, head: 22 });
const fr = A('fridge');
const door = K.fridgeOpen(380, 120, 210, 440, fr - 0.3);
K.milk(door.x, door.y, 0.55, A('door,') - 0.1, { w: 5 });
WB.text('fridge door', 540, 580, A('door,'), { align: 'center', size: 40, color: mu });
const ev = A('every');
S.calendar(770, 170, 150, 130, ev - 0.5, { w: 5 });
WB.text('every day', 845, 330, A('day.') - 0.2, { align: 'center', size: 40 });
// flour -> cupboard
const fl = A('Flour');
K.flour(1045, 470, 1, fl - 0.3);
WB.arrow(1110, 380, 1210, 380, A('goes', I('Flour')) - 0.1, 0.3, { w: 6, head: 22 });
const cb = A('cupboard,');
const shelf = K.cupboardOpen(1320, 140, 240, 420, cb - 0.3);
K.flour(shelf.x, shelf.y, 0.6, cb + 0.5, { w: 5 });
WB.text('cupboard', 1440, 580, cb + 0.3, { align: 'center', size: 40, color: mu });
const kp = A('keeps,');
S.hourglass(1770, 200, 0.8, kp - 0.4, { w: 5 });
WB.text('keeps', 1770, 270, kp, { align: 'center', size: 40 });
const sc = A('scoops.');
K.scoop(1725, 410, 0.75, A('big') - 0.4, { w: 6 });
WB.text('big scoops', 1760, 460, sc - 0.3, { align: 'center', size: 40 });
// the answer comes from the food, not from the furniture
const an = A('answer');
WB.line(160, 640, 1760, 640, an - 0.4, 0.6, { w: 4, color: mu });
const food = WB.text('food', 620, 690, A('comes') - 0.2, { align: 'center', size: 72 });
WB.arrow(730, 735, 1110, 735, A('food,') + 0.2, 0.45, { w: 7, head: 26 });
WB.text('furniture', 1330, 690, A('furniture.') - 0.6, { align: 'center', size: 72 });
S.ring(food, A('food,') - 0.1, { color: ac, w: 6, px: 26, py: 12 });
S.dashLine(1110, 820, 760, 820, A('not') - 0.1, 0.5, { w: 5, color: mu });
WB.poly([[782, 806], [760, 820], [782, 834]], A('not') + 0.4, 0.15, { w: 5, color: mu, amp: 0.4 });
S.cross(935, 820, 26, A('furniture.') + 0.1, { color: ac, w: 7 });
MG.scene({ duration: T, render(t) { WB.render(t); MARK.marks(t); F.apply(t); } });
