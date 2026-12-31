/* Everything the shop sells. To change a price, a size or a name, edit the line here and reload the page.

   mrp     price printed in Tynor's 2026 catalogue, in rupees, all taxes included
   kinds   versions with their own price and code: [name, price, code]. ask:1 also offers "Not sure"
   sizes   the sizes sold; fit names the row of FITS that says what each size measures
   length  1 when the product also comes short or long
   side    'hand', 'foot' or 'arm' when left and right are different
   fits    what a one-size product fits
   in      the shelves it stands on, main shelf first
   care    a note from CARE, shown with the product
   wide    has a landscape photo; the number is where to centre it (0 left, 100 right)
   photo   borrow another product's photo
   words   other words people search for */

const S_L = ['S','M','L'], S_XL = [...S_L,'XL'], S_XXL = [...S_XL,'XXL'], S_XXXL = [...S_XXL,'XXXL'],
      CHILD_XL = ['Child',...S_XL], CHILD_XXL = ['Child',...S_XXL], REG_PLUS = ['Regular','Plus'];

/* The shelves, in the order they appear. words are added to the search of every product on the shelf. */
const SHELVES = [
  {id:'knee',   name:'Knee',               words:'ghutna ghutne kneecap घुटना घुटने'},
  {id:'back',   name:'Back and belly',     words:'kamar peeth pet belt कमर पीठ पेट'},
  {id:'neck',   name:'Neck',               words:'gardan cervical गर्दन'},
  {id:'arm',    name:'Shoulder and arm',   words:'kandha baazu haath fracture कंधा हाथ बाजू'},
  {id:'wrist',  name:'Wrist and elbow',    words:'kalai kohni ungli haath hand finger कलाई कोहनी उंगली हाथ'},
  {id:'foot',   name:'Ankle and foot',     words:'takhna paon pair edi heel टखना पैर पांव एड़ी'},
  {id:'walk',   name:'Walking aids',       words:'chhadi chadi lathi stick cane walker crutch छड़ी लाठी बैसाखी वॉकर व्हीलचेयर'},
  {id:'bath',   name:'Toilet and shower',  words:'toilet latrine potty shauch bathroom शौचालय टॉयलेट बाथरूम'},
  {id:'heat',   name:'Hot and cold',       words:'garam thanda sikai sek ice गरम ठंडा सिकाई सेक'},
  {id:'pillow', name:'Pillows and seats',  words:'takiya gaddi cushion तकिया गद्दी'},
  {id:'legs',   name:'Leg stockings',      words:'mauja moza nas varicose compression मोजे नस'},
  {id:'child',  name:'Children',           words:'baccha bachcha bacche kids बच्चा बच्चे'},
  {id:'trac',   name:'Traction',           words:'khichav vajan खिंचाव'},
  {id:'ex',     name:'Exercise',           words:'kasrat vyayam physiotherapy कसरत व्यायाम'},
  {id:'aid',    name:'Bandages and care',  words:'patti plaster dressing पट्टी प्लास्टर'}
];

/* Notes shown with a product. The ones in READ_FIRST must be opened before the product can be added. */
const CARE = {
  doctor:'Use it only if a doctor or physiotherapist has advised it.',
  hernia:"It doesn't cure a hernia. If the lump turns hard or very painful, or you start vomiting, go to a hospital at once.",
  pregnancy:'Ask your doctor before you wear a belt in pregnancy.',
  boot:'Walk on it only as your doctor has advised.',
  neck:'Stop if you feel dizzy, or notice tingling, numbness or sharper pain, and ask your doctor.',
  tens:"Don't use it if you're pregnant, have epilepsy, or have a pacemaker or other implant, unless your doctor agrees.",
  dial:'Your doctor or physiotherapist sets the dial.',
  sides:'Your doctor or physiotherapist will tell you which side you need.',
  traction:'Use it only if a doctor or physiotherapist has advised traction and told you how much weight to use.',
  warm:'Test the warmth on your wrist first. Keep it off numb or broken skin, and follow the leaflet in the box.',
  electric:"Don't sleep with it switched on. Keep it dry, and keep it off numb or broken skin.",
  cold:'Keep a thin cloth between the pack and your skin, and take it off after 20 minutes.',
  tourniquet:'For trained people taking blood. Take it off within a minute.',
  restrain:'Use it only when a doctor or nurse has advised it, and check the hand often.',
  under2:'Not for children under 2.',
  stockings:'Ask your doctor first if you have diabetes, poor blood flow in your legs, or numb feet.',
  height:'Set the handle level with your wrist while you stand straight with your arms down.',
  crutches:'Leave two or three fingers of space under your armpit, and put your weight on your hands.',
  seat:'Sit only when all three legs are steady on flat ground.',
  brakes:'Lock both brakes before you sit down.',
  wheels:'Lock the wheels before getting in or out.'
};
const READ_FIRST = ['doctor','hernia','tens','dial','sides','traction','tourniquet','restrain'];

/* Tynor's size chart (catalogue pages 9 to 11). how says where to measure.
   Numbers are [inches from, to, cm from, to]. Text is [short label for the button, full wording]. */
const FITS = {
  navel:  {how:'Measure around your waist, at the navel.', S:[28,34,71,86], M:[34,40,86,102], L:[40,46,102,117], XL:[46,52,117,132], XXL:[52,58,132,147]},
  navel2: {how:'Measure around your waist, at the navel.', Regular:[28,40,71,102], Plus:[40,52,102,132]},
  lace:   {how:'Measure around your waist, at the navel.', 'S and M':[28,36,71,91], 'L and XL':[36,44,91,112], 'XXL and XXXL':[44,52,112,132]},
  hip:    {how:'Measure around your body, 3 inches below the navel.', S:[32,38,81,97], M:[38,44,97,112], L:[44,50,112,127], XL:[50,56,127,142], XXL:[56,62,142,157]},
  hip2:   {how:'Measure around your body, 3 inches below the navel.', Regular:[28,40,71,102], Plus:[40,52,102,132]},
  scrotal:{how:'Measure around your body, 3 inches below the navel.', S:[28,34,71,86], M:[34,40,86,102], L:[40,46,102,117], XL:[46,52,117,132]},
  chest:  {how:'Measure around your chest, just below the underarms.', Child:[22,28,56,71], S:[28,34,71,86], M:[34,40,86,102], L:[40,46,102,117], XL:[46,52,117,132], XXL:[52,58,132,147]},
  chest2: {how:'Measure around your chest, just below the underarms.', Regular:[28,40,71,102], Plus:[40,52,102,132]},
  chest2c:{how:'Measure around the chest, just below the underarms.', Child:[16,28,41,71], Regular:[28,40,71,102], Plus:[40,52,102,132]},
  neck:   {how:'Tilt your head back and measure from your breastbone up to your jaw.', Child:[2,2.5,5.1,6.4], S:[3,3.5,7.6,8.9], M:[3.5,4,8.9,10.2], L:[4,4.5,10.2,11.4], XL:[4.5,5,11.4,12.7]},
  thigh:  {how:'Measure around your thigh, 6 inches above the knee.', Child:[11.8,14.8,30,37.6], S:[14.8,17.2,37.6,44], M:[17.2,19.6,44,50], L:[19.6,22,50,56], XL:[22,24.4,56,62], XXL:[24.4,26.8,62,68], XXXL:[26.8,29.2,68,74]},
  thigh2: {how:'Measure around your thigh, 6 inches above the knee.', Regular:[14.8,22,37.6,56], Plus:[22,29.2,56,74]},
  calf:   {how:'Measure around your calf, 6 inches below the knee.', S:[8.5,11,21.6,27.9], M:[11,13.5,27.9,34.3], L:[13.5,16,34.3,40.6], XL:[16,18.5,40.6,47], XXL:[18.5,21,47,53.3]},
  ankle:  {how:'Measure around your leg, 2 inches above the ankle joint.', Child:[5.2,7.2,13,18], S:[7.2,8.4,18,21], M:[8.4,9.6,21,24], L:[9.6,10.8,24,27], XL:[10.8,12,27,30], XXL:[12,13.2,30,34]},
  wrist:  {how:'Measure around your wrist.', S:[4.9,6.1,12.4,15.5], M:[6.1,7.3,15.5,18.5], L:[7.3,8.5,18.5,21.6], XL:[8.5,9.7,21.6,24.6]},
  thumb:  {how:'Measure around your wrist.', Regular:[4.7,7.1,11.9,18], Plus:[7.1,9.5,18,24.1]},
  forearm:{how:'Measure around your forearm, 6 inches up from the wrist.', Child:[5.9,7.2,15,18.3], S:[7.2,8.5,18.3,21.6], M:[8.5,9.8,21.6,24.9], L:[9.8,11.1,24.9,28.2], XL:[11.1,12.4,28.2,31.5]},
  arm30:  {how:'Measure from your wrist to your elbow.', Regular:[7.5,10.5,19,27], Plus:[10.5,13.5,27,34]},
  elbow:  {how:'Keep your arm straight and measure around it, 2 inches (5 cm) below the elbow.', S:[7.4,8.6,18.8,21.9], M:[8.6,9.8,21.9,24.9], L:[9.8,11,24.9,27.9], XL:[11,12.2,27.9,31]},
  palm:   {how:'Measure straight across your palm.', Child:[2.35,2.75,6,7], S:[2.6,3,6.6,7.6], M:[3,3.3,7.6,8.4], L:[3.3,3.7,8.4,9.4]},
  finger: {how:'Measure the length of your finger.', S:[1.5,2,3.8,5.1], M:[2,3,5.1,7.6], L:[3,4,7.6,10.2]},
  face:   {how:'Measure right around your face, just in front of the ears.', Regular:[19.7,25.6,50,65], Plus:[25.6,31.5,65,80]},
  tq:     {how:'Measure around your arm, 6 inches above the elbow.', Small:['about 10 in','an arm of about 10.2 in (25.9 cm)'], Large:['about 16 in','an arm of about 16.1 in (40.9 cm)']},
  height12:{how:'Go by your height.', Regular:['4\'6"–5\'6"','heights from 4 ft 6 in to 5 ft 6 in (137 to 168 cm)'], Plus:['5\'6"–6\'6"','heights from 5 ft 6 in to 6 ft 6 in (168 to 198 cm)']},
  crutch: {how:'Go by your height.', S:['4\'3"–4\'11"','heights from 4 ft 3 in to 4 ft 11 in (130 to 150 cm)'], M:['4\'11"–5\'7"','heights from 4 ft 11 in to 5 ft 7 in (150 to 170 cm)'], L:['5\'7"–6\'3"','heights from 5 ft 7 in to 6 ft 3 in (170 to 190 cm)']},
  length: {how:'Go by your height.', Short:['4\'6"–5\'6"','heights from 4 ft 6 in to 5 ft 6 in (137 to 168 cm)'], Long:['5\'6"–6\'6"','heights from 5 ft 6 in to 6 ft 6 in (168 to 198 cm)']},
  shoe:   {how:'Go by your shoe size, or measure your foot.', Child:['foot 15–19 cm','a foot 15.3 to 18.7 cm long (EU shoe size 25 to 30)'], S:['UK 2.5–4.5','UK shoe size 2.5 to 4.5 (foot 21.8 to 23.7 cm)'], M:['UK 4.5–6.5','UK shoe size 4.5 to 6.5 (foot 23.7 to 25.4 cm)'], L:['UK 6.5–8.5','UK shoe size 6.5 to 8.5 (foot 25.4 to 27 cm)'], XL:['UK 8.5–10.5','UK shoe size 8.5 to 10.5 (foot 27 to 28.8 cm)']},
  shoech: {how:"Measure your child's foot, heel to toe.", 'Child 1':['19–21 cm','a foot 18.7 to 20.7 cm long (EU shoe size 30 to 33)'], 'Child 2':['17–19 cm','a foot 16.7 to 18.7 cm long (EU shoe size 27 to 30)'], 'Child 3':['15–17 cm','a foot 15.3 to 16.7 cm long (EU shoe size 25 to 27)']},
  semi:   {how:'Go by your shoe size, or measure your foot.', S:['EU 29–34','EU shoe size 29 to 34 (foot 18 to 21.3 cm)'], M:['UK 1–6','UK shoe size 1 to 6 (foot 21.3 to 25 cm)'], L:['UK 6–9','UK shoe size 6 to 9 (foot 25 to 27.5 cm)']},
  boot:   {how:'Go by your shoe size.', S:['UK 2.5–6','UK shoe size 2.5 to 6'], M:['UK 6.5–9','UK shoe size 6.5 to 9'], L:['UK 9.5–12','UK shoe size 9.5 to 12']},
  mcs:    {how:'Measure around your ankle, and around the widest part of your calf.', S:['ankle 20–23 cm','an ankle of 20 to 23 cm and a calf of 29 to 39 cm'], M:['ankle 23–26 cm','an ankle of 23 to 26 cm and a calf of 33 to 42 cm'], L:['ankle 26–29 cm','an ankle of 26 to 29 cm and a calf of 36 to 45 cm'], XL:['ankle 29–31 cm','an ankle of 29 to 31 cm and a calf of 39 to 47 cm'], XXL:['ankle 31–34 cm','an ankle of 31 to 34 cm and a calf of 44 to 50 cm']},
  mcst:   {how:'Measure around your ankle, the widest part of your calf, and the top of your thigh.', S:['ankle 20–23 cm','an ankle of 20 to 23 cm, a calf of 29 to 39 cm and a thigh of 48 to 63 cm'], M:['ankle 23–26 cm','an ankle of 23 to 26 cm, a calf of 33 to 42 cm and a thigh of 54 to 67 cm'], L:['ankle 26–29 cm','an ankle of 26 to 29 cm, a calf of 36 to 45 cm and a thigh of 58 to 72 cm'], XL:['ankle 29–31 cm','an ankle of 29 to 31 cm, a calf of 39 to 47 cm and a thigh of 63 to 74 cm'], XXL:['ankle 31–34 cm','an ankle of 31 to 34 cm, a calf of 44 to 50 cm and a thigh of 66 to 85 cm']}
};

const PRODUCTS = [
  /* knee */
  {id:'d07', code:'D-07', name:'Knee cap with patellar ring', mrp:854, sizes:S_XXL, fit:'thigh', in:'knee', about:'Knitted support that steadies a weak or painful knee.', more:['A silicone ring sits around the kneecap and eases pressure on it.', 'The knit stretches four ways, so it fits close without bunching behind the knee.']},
  {id:'d04', code:'D-04', name:'Knee cap, pair', mrp:448, sizes:S_XXXL, fit:'thigh', in:'knee', about:'Stretch sleeves for everyday knee pain.'},
  {id:'d05', code:'D-05', name:'Knee cap, open patella', mrp:529, sizes:S_XXL, fit:'thigh', in:'knee', about:'Sleeve with an opening that takes pressure off the kneecap.'},
  {id:'d06', code:'D-06', name:'Knee cap with rigid hinge', mrp:856, sizes:S_XXL, fit:'thigh', in:'knee', about:'Side hinges steady a weak knee.'},
  {id:'d08', code:'D-08', name:'Elastic knee support', mrp:778, sizes:S_XXL, fit:'thigh', in:'knee', about:'Stretch support for a weak or painful knee.'},
  {id:'d23', code:'D-23', name:'Knee cap Comfeel, pair', mrp:552, sizes:S_XXL, fit:'thigh', in:'knee', about:'Knitted knee sleeves for daily wear.'},
  {id:'d19', code:'D-19', name:'Patellar support', mrp:300, in:'knee', about:'Strap worn just below the kneecap.', more:['Lifts the kneecap slightly to ease pain at the front of the knee.', 'The strap lets you set how firm it feels.'], fits:'12 to 20 in (30 to 51 cm) around the knee'},
  {id:'d09', code:'D-09', name:'Functional knee support', mrp:1767, sizes:S_XXL, fit:'thigh', in:'knee', about:'Hinged brace for ligament injuries.', care:'doctor'},
  {id:'j09', code:'J-09', name:'Knee support Sportif, neoprene', mrp:1032, sizes:S_XXL, fit:'thigh', in:'knee', about:'Snug, warm support for an active knee.'},
  {id:'j05', code:'J-05', name:'Knee wrap, neoprene', mrp:1544, sizes:REG_PLUS, fit:'thigh2', in:'knee', about:'Warm wraparound support that opens flat.'},
  {id:'j15', code:'J-15', name:'Knee wrap, hinged, neoprene', mrp:1904, sizes:CHILD_XXL, fit:'thigh', in:'knee', about:'Wraparound support with side hinges.'},
  {id:'j01', code:'J-01', name:'Knee support, hinged, neoprene', mrp:2260, sizes:S_XXXL, fit:'thigh', in:'knee', about:'Warm, hinged support for a weak knee.'},
  {id:'j08', code:'J-08', name:'OA knee support, neoprene', kinds:{title:'Side', of:[['Right varus or left valgus',1964,'J-08'], ['Left varus or right valgus',1964,'J-08']], ask:1}, sizes:S_XXL, fit:'thigh', in:'knee', about:'Shifts load off the worn side of an arthritic knee.', care:'sides', words:'arthritis gathiya'},
  {id:'d12', code:'D-12', name:'Knee cap with TENS', mrp:1701, sizes:S_L, fit:'thigh', in:'knee', about:'Knee sleeve with a small pulse unit for pain relief.', care:'tens', words:'machine electric'},
  {id:'d58', code:'D-58', name:'Adjustable R.O.M. knee brace', mrp:2557, in:'knee', about:'Hinged wrap that limits how far the knee bends.', fits:'14.8 to 22 in (37.6 to 56 cm) around the thigh, 6 inches above the knee', care:'doctor'},
  {id:'d10', code:'D-10', name:'R.O.M. knee brace, 18 inch', mrp:2854, in:'knee', about:'Sets how far the knee can bend after an injury or surgery.', fits:'14.8 to 22 in (37.6 to 56 cm) around the thigh, 6 inches above the knee', care:'doctor'},
  {id:'d48', code:'D-48', name:'R.O.M. knee brace, 22 inch', mrp:2821, in:'knee', about:'Longer brace that sets how far the knee can bend.', fits:'19 to 27 in (48 to 69 cm) around the thigh, 6 inches above the knee', care:'doctor'},
  {id:'d13', code:'D-13', name:'Knee immobilizer, 14 inch', mrp:1152, sizes:CHILD_XXL, fit:'thigh', in:'knee', about:'Splint that keeps the knee straight while it heals.', care:'doctor'},
  {id:'d44', code:'D-44', name:'Knee immobilizer, 14 inch', mrp:1080, sizes:CHILD_XXL, fit:'thigh', in:'knee', about:'Splint that keeps the knee straight while it heals.', care:'doctor', photo:'d13'},
  {id:'d11', code:'D-11', name:'Knee immobilizer, 19 inch', mrp:1392, sizes:S_XXL, fit:'thigh', in:'knee', about:'Keeps the knee straight while it heals.', care:'doctor'},
  {id:'d28', code:'D-28', name:'Knee immobilizer, 22 inch', mrp:1750, sizes:S_XXL, fit:'thigh', in:'knee', about:'Longer splint that keeps the knee straight.', care:'doctor'},
  {id:'l06', code:'L-06', name:'Knee cap, pair, OAC', mrp:369, sizes:S_XL, in:'knee', about:'Lower-priced knee sleeves from the OAC range.'},
  {id:'l42', code:'L-42', name:'Knee immobilizer, 19 inch, OAC', mrp:1072, sizes:S_L, fit:'thigh', in:'knee', about:'Lower-priced knee splint from the OAC range.', care:'doctor'},

  /* back */
  {id:'a15', code:'A-15', name:'Lumbo Support Uni', mrp:1268, sizes:REG_PLUS, fit:'navel2', in:'back', about:'Firm, shaped support for a painful lower back.'},
  {id:'a05', code:'A-05', name:'Lumbo sacral belt', mrp:1163, sizes:S_XXL, fit:'navel', in:'back', about:'Lower-back belt for back pain and strain.', words:'slip disc lumbar belt'},
  {id:'a06', code:'A-06', name:'Lumbo sacral belt, black', mrp:1163, sizes:S_XXL, fit:'navel', in:'back', about:'Lower-back belt for back pain and strain, in black.', words:'slip disc lumbar belt'},
  {id:'a04', code:'A-04', name:'LS belt Lumbopore', mrp:1619, sizes:S_XXL, fit:'navel', in:'back', about:'Lower-back belt for back pain and after surgery.', words:'slip disc lumbar belt'},
  {id:'a07', code:'A-07', name:'Contoured L.S. support', mrp:1467, sizes:S_XXL, fit:'navel', in:'back', about:'Lower-back support shaped to the curve of the spine.', words:'slip disc lumbar belt'},
  {id:'a36', code:'A-36', name:'Back support belt', mrp:1363, sizes:S_XXL, fit:'navel', in:'back', about:'Black stretch belt for lower-back strain.'},
  {id:'a30', code:'A-30', name:'Lacepull L.S. belt', mrp:1977, sizes:['S and M','L and XL','XXL and XXXL'], fit:'lace', in:'back', about:'Lower-back belt with pull laces for a firm fit.'},
  {id:'a29', code:'A-29', name:'Lumbo Lacepull brace', mrp:2482, sizes:['S and M','L and XL','XXL and XXXL'], fit:'lace', in:'back', about:'Back brace with pull laces that tighten it evenly.'},
  {id:'a01', code:'A-01', name:'Abdominal support, 9 inch', mrp:930, sizes:S_XXL, fit:'navel', in:'back', about:'Holds the belly firm after surgery or childbirth.', words:'tummy delivery c-section caesarean operation'},
  {id:'a03', code:'A-03', name:'Abdominal belt', mrp:972, sizes:S_XXL, fit:'navel', in:'back', about:'Stretch belt that supports the belly after surgery or childbirth.', words:'tummy delivery c-section caesarean operation'},
  {id:'a35', code:'A-35', name:'Pregnancy belt', mrp:1037, sizes:S_XXL, fit:'hip', in:'back', about:'Lifts the belly to ease back strain in pregnancy.', care:'pregnancy', words:'maternity garbhavastha गर्भवती'},
  {id:'a33', code:'A-33', name:'Posture corrector', mrp:999, sizes:CHILD_XL, fit:'chest', in:'back', about:'Draws rounded shoulders back to help you stand straighter.', words:'posture back straight'},
  {id:'a38', code:'A-38', name:'Posture corrector Sleek', mrp:771, in:'back', about:'Slim strap that keeps your shoulders back.', words:'posture back straight'},
  {id:'a13', code:'A-13', name:'Taylor\'s brace', mrp:2888, sizes:REG_PLUS, fit:'navel2', length:1, in:'back', about:'Long brace that limits bending of the upper and lower back.', care:'doctor'},
  {id:'a12', code:'A-12', name:'Ash brace (hyper extension brace)', mrp:2016, sizes:REG_PLUS, fit:'height12', in:'back', about:'Stops the spine bending forward while it heals.', care:'doctor'},
  {id:'a09', code:'A-09', name:'Rib belt', mrp:767, sizes:REG_PLUS, fit:'chest2', in:'back', about:'Wraps the chest to ease pain from bruised or cracked ribs.'},
  {id:'a11', code:'A-11', name:'Chest binder', mrp:1274, sizes:S_XXL, fit:'chest', in:'back', about:'Holds the chest steady after heart or chest surgery.', care:'doctor'},
  {id:'a16', code:'A-16', name:'Hernia belt', mrp:850, sizes:REG_PLUS, fit:'hip2', in:'back', about:'Gentle pressure over a groin hernia until surgery.', care:'hernia', words:'inguinal'},
  {id:'a39', code:'A-39', name:'Abdominal hernia pad', mrp:221, in:'back', about:'Pad worn under an abdominal belt, over a belly hernia.', care:'hernia'},
  {id:'a02', code:'A-02', name:'Pelvic binder', mrp:845, sizes:S_XL, fit:'hip', in:'back', about:'Wraps the hips firmly after a pelvic injury.', care:'doctor', wide:50},
  {id:'l01', code:'L-01', name:'Contoured L.S. belt, OAC', mrp:1011, sizes:S_XL, fit:'navel', in:'back', about:'Lower-priced contoured belt from the OAC range.', words:'slip disc lumbar belt'},
  {id:'l02', code:'L-02', name:'Lumbo sacral belt, OAC', mrp:826, sizes:S_XL, fit:'navel', in:'back', about:'Lower-priced lower-back belt from the OAC range.', words:'slip disc lumbar belt'},
  {id:'l03', code:'L-03', name:'Abdominal belt, OAC', mrp:639, sizes:S_XL, fit:'navel', in:'back', about:'Lower-priced belly support from the OAC range.', words:'tummy delivery operation'},

  /* neck */
  {id:'b31', code:'B-31', name:'Neck corrector and relaxer', mrp:845, in:'neck', about:'Curved rest that eases a stiff, tired neck.', more:['Lie on your back with the curve under your neck, and let your head relax.', 'The curve has a soft fabric cover.'], fits:'a neck 3 to 4.5 in (7.6 to 11.4 cm) long, from breastbone to jaw', care:'neck'},
  {id:'b07', code:'B-07', name:'Cervical collar, soft', mrp:396, sizes:S_L, fit:'neck', in:'neck', about:'Foam collar that rests a sore neck.', words:'spondylitis'},
  {id:'b02', code:'B-02', name:'Cervical collar, soft with support', mrp:415, sizes:S_XL, fit:'neck', in:'neck', about:'Soft collar with a firmer support inside.', words:'spondylitis'},
  {id:'b03', code:'B-03', name:'Cervical collar, hard adjustable', mrp:549, sizes:S_L, fit:'neck', in:'neck', about:'Firm collar with a chin height you can set.', care:'doctor', words:'spondylitis'},
  {id:'b05', code:'B-05', name:'Cervical orthosis (Philadelphia)', kinds:{title:'Material', of:[['Ethafoam',1241,'B-05'], ['Plastazote',1309,'B-10']]}, sizes:CHILD_XL, fit:'neck', in:'neck', about:'Rigid two-piece collar that keeps the neck still.', care:'doctor', words:'spondylitis'},
  {id:'b08', code:'B-08', name:'Cervical pillow, regular', mrp:1175, in:'neck pillow', about:'Shaped pillow that keeps your neck level while you sleep.', fits:'a neck 3 to 4.5 in (7.6 to 11.4 cm) long, from breastbone to jaw', wide:60},
  {id:'b19', code:'B-19', name:'Contoured cervical pillow', mrp:1590, in:'neck pillow', about:'Wave-shaped pillow that supports the curve of your neck.', fits:'a neck 3 to 4.5 in (7.6 to 11.4 cm) long, from breastbone to jaw', wide:60},

  /* arm */
  {id:'c01', code:'C-01', name:'Pouch arm sling, Tropical', mrp:464, sizes:CHILD_XXL, fit:'chest', in:'arm', about:'Airy sling that carries the arm after a fracture or sprain.'},
  {id:'c06', code:'C-06', name:'Pouch arm sling, Baggy', mrp:505, sizes:CHILD_XXL, fit:'chest', in:'arm', about:'Roomy sling with space for a plaster cast.'},
  {id:'c05', code:'C-05', name:'Clavicle brace with fastening tape', mrp:626, sizes:CHILD_XXL, fit:'chest', in:'arm', about:'Holds the shoulders back while a collarbone heals.', care:'doctor', words:'collarbone figure 8 hansli'},
  {id:'c02', code:'C-02', name:'Universal shoulder immobilizer', mrp:886, sizes:['Child','Regular','Plus'], fit:'chest2c', in:'arm', about:'Keeps the shoulder and arm still against the body.', care:'doctor'},
  {id:'c03', code:'C-03', name:'Elastic shoulder immobilizer', mrp:1075, sizes:S_XL, fit:'chest', in:'arm', about:'Stretch wrap that holds the arm to the chest.', care:'doctor'},
  {id:'j14', code:'J-14', name:'Shoulder support, neoprene', mrp:1249, sizes:REG_PLUS, fit:'chest2', in:'arm', about:'Warm wrap for a sore or weak shoulder.'},
  {id:'l04', code:'L-04', name:'Pouch arm sling, Oxypore', mrp:332, sizes:S_XL, fit:'chest', in:'arm', about:'Lower-priced arm sling from the OAC range.'},

  /* wrist */
  {id:'j03', code:'J-03', name:'Wrist brace with thumb, neoprene', mrp:505, in:'wrist', about:'Warm wrap for wrist sprains and strain.', more:['Wraps the wrist and thumb, and leaves your fingers free to move.', 'Keeps the joint warm and gently compressed.'], fits:'5 to 9.5 in (12.7 to 24.1 cm) around the wrist'},
  {id:'e06', code:'E-06', name:'Wrist brace with thumb', mrp:274, in:'wrist', about:'Wraps the wrist and thumb for sprains.', fits:'5 to 9.5 in (12.7 to 24.1 cm) around the wrist'},
  {id:'e05', code:'E-05', name:'Wrist brace with double lock', mrp:230, sizes:S_L, fit:'wrist', in:'wrist', about:'Firm wrap for a weak or strained wrist.'},
  {id:'e43', code:'E-43', name:'Wrist splint, ambidextrous', mrp:663, sizes:S_XL, fit:'wrist', in:'wrist', about:'Wrist splint that fits either hand.'},
  {id:'e01', code:'E-01', name:'Elastic wrist splint', mrp:450, sizes:S_XL, fit:'forearm', side:'hand', in:'wrist', about:'Holds the wrist straight for sprains and carpal tunnel.'},
  {id:'e03', code:'E-03', name:'Wrist and forearm splint', mrp:716, sizes:CHILD_XL, fit:'forearm', side:'hand', in:'wrist', about:'Longer splint that rests the wrist and forearm.'},
  {id:'e44', code:'E-44', name:'Wrist splint with thumb', mrp:822, sizes:S_XL, fit:'forearm', in:'wrist', about:'Holds the wrist and thumb still.'},
  {id:'f06', code:'F-06', name:'Thumb spica splint', mrp:375, sizes:REG_PLUS, fit:'thumb', in:'wrist', about:'Rests the thumb after a sprain or strain.'},
  {id:'e30', code:'E-30', name:'Forearm splint', mrp:790, sizes:REG_PLUS, fit:'arm30', in:'wrist', about:'Firm splint that keeps the forearm still.', care:'doctor'},
  {id:'e29', code:'E-29', name:'Hand resting splint', mrp:742, sizes:['Child','S','M','L'], fit:'palm', side:'hand', in:'wrist', about:'Keeps the hand and fingers in a rested position.', care:'doctor'},
  {id:'e11', code:'E-11', name:'Elbow support', mrp:276, sizes:S_XL, fit:'elbow', in:'wrist', about:'Stretch sleeve for a sore elbow.'},
  {id:'e10', code:'E-10', name:'Tennis elbow support', mrp:360, sizes:S_XL, fit:'elbow', in:'wrist', about:'Strap that eases pain on the outside of the elbow.', words:'tennis elbow band'},
  {id:'e46', code:'E-46', name:'R.O.M. elbow brace', mrp:3198, side:'arm', in:'wrist arm', about:'Controls how far the elbow bends after an injury or surgery.', more:['A dial limits how far the elbow can bend and straighten.', 'The arm sling and shoulder pad adjust to your length.'], fits:'7.2 to 11.1 in (18.3 to 28.2 cm) around the forearm, 6 inches up from the wrist', care:'dial'},
  {id:'f02', code:'F-02', name:'Finger cot', mrp:159, sizes:S_L, fit:'finger', in:'wrist', about:'Splint that guards an injured fingertip.'},
  {id:'f03', code:'F-03', name:'Finger extension splint', mrp:271, sizes:S_L, fit:'finger', in:'wrist', about:'Keeps an injured finger straight.'},
  {id:'f04', code:'F-04', name:'Frog splint', mrp:143, sizes:S_L, fit:'finger', in:'wrist', about:'Folds round the finger to hold it still.'},
  {id:'f05', code:'F-05', name:'Mallet finger splint', mrp:120, in:'wrist', about:'Keeps a drooping fingertip straight.', fits:'fingers 2 to 4 in (5.1 to 10.2 cm) long'},

  /* foot */
  {id:'d01', code:'D-01', name:'Ankle binder', mrp:365, sizes:S_XXL, fit:'ankle', in:'foot', about:'Everyday ankle support for sprains.'},
  {id:'d53', code:'D-53', name:'Ankle binder Urbane', mrp:525, sizes:S_XL, fit:'ankle', in:'foot', about:'Snug ankle support for sprains and weak ankles.'},
  {id:'d02', code:'D-02', name:'Ankle brace', mrp:859, sizes:CHILD_XL, fit:'ankle', in:'foot', about:'Firm brace that stops the ankle twisting.'},
  {id:'d25', code:'D-25', name:'Anklet Comfeel, pair', mrp:408, sizes:S_XXL, fit:'ankle', in:'foot', about:'Knitted ankle sleeves for daily wear.'},
  {id:'d03', code:'D-03', name:'Anklet, pair', mrp:360, sizes:S_XXL, fit:'ankle', in:'foot', about:'Stretch sleeves that keep both ankles warm and supported.'},
  {id:'d57', code:'D-57', name:'Ankle wrap Sleek, elastic', mrp:269, in:'foot', about:'Thin stretch wrap for a weak ankle.', fits:'7.2 to 12 in (18 to 30 cm) around the leg, 2 inches above the ankle'},
  {id:'j12', code:'J-12', name:'Ankle support, neoprene', mrp:1083, in:'foot', about:'Warm wrap for a sprained or stiff ankle.', fits:'7.2 to 12 in (18 to 30 cm) around the leg, 2 inches above the ankle'},
  {id:'d26', code:'D-26', name:'Ankle splint', mrp:1011, in:'foot', about:'Side shells that stop the ankle rolling.', fits:'7.2 to 12 in (18 to 30 cm) around the leg, 2 inches above the ankle'},
  {id:'d40', code:'D-40', name:'Air ankle splint', mrp:1230, in:'foot', about:'Side shells with air cushions for a sprained ankle.', fits:'7.2 to 12 in (18 to 30 cm) around the leg, 2 inches above the ankle'},
  {id:'d60', code:'D-60', name:'Walker boot Air Pro, long', mrp:5171, sizes:S_L, fit:'boot', in:'foot', about:'Holds the foot and ankle steady while an injury heals.', more:['A built-in air pump gives a closer, more even fit.', 'Firm outer shell, soft inner liner and a curved sole that helps you roll through each step.'], care:'boot', words:'fracture plaster cast shoe boot'},
  {id:'d59', code:'D-59', name:'Walker boot Air Pro, short', mrp:5171, sizes:S_L, fit:'boot', in:'foot', about:'Shorter air boot for foot and ankle injuries.', care:'boot', words:'fracture plaster cast shoe boot'},
  {id:'c08', code:'C-08', name:'Cast shoe, rocker sole', mrp:1106, sizes:S_XL, fit:'shoe', in:'foot', about:'Open shoe worn over a plaster cast.', words:'plaster fracture shoe'},
  {id:'d41', code:'D-41', name:'PF night splint Derotation', mrp:1993, sizes:S_L, fit:'shoe', in:'foot', about:'Keeps the foot stretched overnight to ease heel pain.', words:'heel plantar fasciitis edi'},
  {id:'d17', code:'D-17', name:'Foot drop splint', mrp:1158, sizes:CHILD_XL, fit:'shoe', side:'foot', in:'foot', about:'Holds the foot up so it doesn\'t drag when you walk.', care:'doctor', words:'afo footdrop'},
  {id:'d43', code:'D-43', name:'Foot drop splint with liner', mrp:1299, sizes:CHILD_XL, fit:'shoe', side:'foot', in:'foot', about:'Foot drop splint with a softer inner liner.', care:'doctor', words:'afo footdrop'},
  {id:'k10', code:'K-10', name:'Medial arch orthosis, pair', mrp:509, sizes:S_L, fit:'shoe', in:'foot', about:'Insoles that support flat feet.', more:['They go inside your own shoes.', 'Firm under the arch, so your weight spreads more evenly.'], words:'flat foot insole sole'},
  {id:'k05', code:'K-05', name:'Comfort gel insole', mrp:620, in:'foot', about:'Gel insole for long days on your feet.', words:'sole shoe'},
  {id:'k01', code:'K-01', name:'Full silicone insole, pair', mrp:1908, sizes:S_XL, fit:'shoe', in:'foot', about:'Cushions the whole foot.', words:'sole shoe'},
  {id:'k03', code:'K-03', name:'Pain relief insole for plantar fasciitis', mrp:1674, sizes:['XS','S','M','L','XL'], in:'foot', about:'Insole for heel and arch pain.', words:'heel sole plantar fasciitis edi'},
  {id:'k02', code:'K-02', name:'Silicone heel cushion, pair', mrp:917, sizes:S_XL, fit:'shoe', in:'foot', about:'Softens each step for heel pain.', words:'heel edi'},
  {id:'k15', code:'K-15', name:'Arch support Semi Pro, pair', mrp:447, sizes:S_L, fit:'semi', in:'foot', about:'Small insoles that lift the arch.', words:'flat foot insole sole'},
  {id:'k14', code:'K-14', name:'Bunion splint', mrp:605, in:'foot', about:'Holds the big toe straighter to ease bunion pain.', fits:'UK shoe sizes 1 to 11'},
  {id:'k04', code:'K-04', name:'Silicone toe separator, pair', mrp:183, sizes:S_L, fit:'shoe', in:'foot', about:'Keeps toes from rubbing.'},

  /* walk */
  {id:'l08', code:'L-08', name:'Walking stick, L type', kinds:{title:'Colour', of:[['Gold',692,'L-08'], ['Silver',692,'L-08'], ['Black',692,'L-08']]}, in:'walk', about:'Adjustable stick with an L-shaped handle.', fits:'heights from 4 ft 10 in to 6 ft (147 to 183 cm)', care:'height'},
  {id:'l07', code:'L-07', name:'Walking stick, soft top handle', kinds:{title:'Colour', of:[['Silver',882,'L-07'], ['Black',882,'L-07']]}, in:'walk', about:'Adjustable stick with a soft handle.', fits:'heights from 4 ft 10 in to 6 ft (147 to 183 cm)', care:'height'},
  {id:'l32', code:'L-32', name:'Walking stick, tripod', mrp:900, in:'walk', about:'Three feet, so it stands on its own.', fits:'heights from 4 ft 10 in to 6 ft (147 to 183 cm)', care:'height'},
  {id:'l12', code:'L-12', name:'Walking stick, quadripod', mrp:1045, in:'walk', about:'Four feet for extra balance.', fits:'heights from 4 ft 10 in to 6 ft (147 to 183 cm)', care:'height'},
  {id:'l36', code:'L-36', name:'Quadra stick', mrp:1048, in:'walk', about:'Stick with a wide four-point rubber base.', fits:'heights from 4 ft 10 in to 6 ft (147 to 183 cm)', care:'height'},
  {id:'l55', code:'L-55', name:'Walking stick, quadripod HD', mrp:791, in:'walk', about:'Heavy-duty stick with four feet.', fits:'heights from 4 ft 10 in to 6 ft (147 to 183 cm)', care:'height'},
  {id:'l56', code:'L-56', name:'Walking stick, tripod HD', mrp:708, in:'walk', about:'Heavy-duty stick with three feet.', fits:'heights from 4 ft 10 in to 6 ft (147 to 183 cm)', care:'height'},
  {id:'l59', code:'L-59', name:'Tripod stick', mrp:1050, in:'walk', about:'Stick with a three-point rubber base.', care:'height'},
  {id:'l51', code:'L-51', name:'Walking stick with seat', mrp:1799, in:'walk', about:'Opens into a small seat when you need a rest.', fits:'heights from 5 ft to 6 ft 4 in (152 to 192 cm)', care:'seat'},
  {id:'l13', code:'L-13', name:'Elbow crutch, adjustable', mrp:1193, in:'walk', about:'Crutch with a forearm cuff.', fits:'heights from 4 ft 11 in to 6 ft 1 in (149.5 to 185.5 cm)', care:'height', words:'baisakhi vaisakhi crutches'},
  {id:'l21', code:'L-21', name:'Axillary crutches, pair', mrp:2926, sizes:S_L, fit:'crutch', in:'walk', about:'Underarm crutches, sold as a pair.', care:'crutches', words:'baisakhi vaisakhi underarm crutches'},
  {id:'l37', code:'L-37', name:'Walker, foldable Ergo', mrp:1783, in:'walk', about:'Walking frame that folds flat.', fits:'heights from 5 ft to 6 ft 2 in (152 to 188 cm)', care:'height'},
  {id:'l34', code:'L-34', name:'Walker HD, all pods', mrp:2743, in:'walk', about:'Heavy-duty frame with four rubber feet.', fits:'heights from 5 ft to 6 ft 2 in (152 to 188 cm)', care:'height'},
  {id:'l20', code:'L-20', name:'Reciprocal walker, aluminium, all pods', mrp:3463, in:'walk', about:'Each side moves on its own, so one side always stays down.', fits:'heights from 5 ft to 6 ft 2 in (152 to 188 cm)', care:'height'},
  {id:'l29', code:'L-29', name:'Walker HD with front wheels', mrp:2984, in:'walk', about:'Heavy-duty frame with two front wheels.', fits:'heights from 5 ft to 6 ft 2 in (152 to 188 cm)', care:'height'},
  {id:'l28', code:'L-28', name:'Walker with front wheels, aluminium', mrp:3734, in:'walk', about:'Light frame that rolls forward on two wheels.', fits:'heights from 5 ft to 6 ft 2 in (152 to 188 cm)', care:'height'},
  {id:'l58', code:'L-58', name:'Rollator with seat, HD', kinds:{title:'Colour', of:[['Red',7997,'L-58'], ['Blue',7997,'L-58'], ['Black',7997,'L-58']]}, in:'walk', about:'Heavy-duty four-wheel walker with brakes and a seat.', fits:'heights from 5 ft 1 in to 6 ft (155 to 182 cm)', care:'brakes'},
  {id:'l57', code:'L-57', name:'Rollator with seat, aluminium', kinds:{title:'Colour', of:[['Red',9999,'L-57'], ['Blue',9999,'L-57'], ['Black',9999,'L-57']]}, in:'walk', about:'Four-wheel walker with brakes, a basket and a seat.', fits:'heights from 5 ft 1 in to 6 ft (155 to 182 cm)', care:'brakes'},
  {id:'l52', code:'L-52', name:'Wheelchair, 18 inch', mrp:8188, in:'walk', about:'Wheelchair with armrests, footrests and large rear wheels.', care:'wheels', words:'wheel chair'},
  {id:'l09', code:'L-09', name:'Rubber foot for L-08 stick, 19 mm', mrp:67, in:'walk', about:'Spare foot for the L type walking stick.'},
  {id:'l10', code:'L-10', name:'Rubber foot for L-21 crutch, 22 mm', mrp:124, in:'walk', about:'Spare foot for the axillary crutch.'},
  {id:'l11', code:'L-11', name:'Rubber foot for L-12 stick, 13 mm', mrp:41, in:'walk', about:'Spare foot for the quadripod stick.'},
  {id:'l33', code:'L-33', name:'Rubber foot for L-20 and L-29 walkers, 28 mm', mrp:76, in:'walk', about:'Spare foot for the walking frame.'},
  {id:'l38', code:'L-38', name:'Rubber foot for L-32 stick, 15 mm', mrp:34, in:'walk', about:'Spare foot for the tripod stick.'},
  {id:'l40', code:'L-40', name:'Rubber foot for L-36 Quadra stick, 13 mm', mrp:41, in:'walk', about:'Spare foot for the Quadra stick.'},
  {id:'l46', code:'L-46', name:'Trio base for L-44 stick, 19 mm', mrp:277, in:'walk', about:'Three-point base that lets a stick stand up.'},
  {id:'l47', code:'L-47', name:'Tetra base for L-45 stick, 19 mm', mrp:350, in:'walk', about:'Four-point base that lets a stick stand up.'},

  /* bath */
  {id:'l43', code:'L-43', name:'Commode chair Ergo', mrp:2803, in:'bath', about:'Folding-frame bedside toilet chair with a pot.', fits:'heights from 5 ft to 6 ft 2 in (152 to 188 cm)'},
  {id:'l35', code:'L-35', name:'Commode chair', mrp:4031, in:'bath', about:'Bedside toilet chair with a removable pot.', fits:'heights from 5 ft to 6 ft 2 in (152 to 188 cm)'},
  {id:'l17', code:'L-17', name:'Commode chair with wheels', mrp:6195, in:'bath', about:'Toilet chair on wheels, with a removable pot.', fits:'heights from 5 ft to 6 ft 2 in (152 to 188 cm)'},
  {id:'l53', code:'L-53', name:'Commode seat raiser, 4 inch', mrp:2600, in:'bath', about:'Raises a western toilet seat by 4 inches.', words:'english toilet'},
  {id:'l54', code:'L-54', name:'Shower chair', mrp:4400, in:'bath', about:'Bath seat with a back, armrests and non-slip feet.', fits:'heights from 4 ft 10 in to 6 ft (147 to 183 cm)'},
  {id:'l50', code:'L-50', name:'Pot with lid for commode chair', mrp:306, in:'bath', about:'Spare pot and lid for the commode chair.'},
  {id:'l39', code:'L-39', name:'Rubber foot for L-35 commode chair, 25 mm', mrp:43, in:'bath', about:'Spare foot for the commode chair.'},

  /* heat */
  {id:'i44', code:'I-44', name:'Hot and cold pack', mrp:735, in:'heat', about:'Warm it or chill it, then strap it on.', care:'warm'},
  {id:'i73', code:'I-73', name:'Heating pad Ortho', kinds:{title:'Size', of:[['Regular',1385,'I-73'], ['Extra large',1555,'I-73']]}, in:'heat back', about:'Electric heat for a stiff back or sore muscles.', care:'electric', wide:15, words:'electric heat'},
  {id:'i71', code:'I-71', name:'Heating belt Ortho', kinds:{title:'Size', of:[['Mini',1047,'I-71'], ['Regular',1200,'I-71'], ['XL',1437,'I-71']]}, in:'heat back', about:'Electric heat belt that wraps round the back.', care:'electric', words:'electric heat'},
  {id:'i88', code:'I-88', name:'Ortho heating gel bag, poly', mrp:575, in:'heat', about:'Gel bag that warms sore shoulders and joints.', care:'warm'},
  {id:'i89', code:'I-89', name:'Ortho heating gel bag, fabric', mrp:615, in:'heat', about:'Heating gel bag with a soft fabric cover.', care:'warm'},
  {id:'h11', code:'H-11', name:'Cool pack', kinds:{title:'Size', of:[['Regular',400,'H-11'], ['Large',486,'H-11']]}, in:'heat', about:'Cold gel pack for fever, headache and fresh sprains.', care:'cold', words:'ice bag fever bukhar'},
  {id:'h12', code:'H-12', name:'Eye cool pack', mrp:242, in:'heat', about:'Cool mask for tired or puffy eyes.', care:'cold', words:'eye mask'},
  {id:'i02', code:'I-02', name:'Cool pack knee wrap', mrp:1055, in:'heat knee', about:'Knee wrap that holds a cold pack in place.', fits:'14.8 to 22 in (37.6 to 56 cm) around the thigh, 6 inches above the knee', care:'cold'},

  /* pillow */
  {id:'90102', code:'90102', name:'Elite Lumbo backrest', kinds:{title:'Colour', of:[['Black',1382,'90102'], ['Grey',1382,'90102']]}, in:'pillow back', about:'Lower-back cushion for an office chair.'},
  {id:'i46', code:'I-46', name:'Back rest, full', mrp:2110, in:'pillow back', about:'Full-length back support for a chair or car seat.', fits:'heights from 5 ft to 6 ft 4 in (152 to 192 cm)'},
  {id:'90107', code:'90107', name:'Elite travel pillow', mrp:999, in:'pillow neck', about:'U-shaped neck pillow for journeys.'},
  {id:'90202', code:'90202', name:'Royale travel pillow', mrp:1029, in:'pillow neck', about:'Neck pillow for car, train and flight.'},
  {id:'90304', code:'90304', name:'Car neck pillow', mrp:1010, in:'pillow neck', about:'Fits on the headrest to support your neck as you drive.'},
  {id:'h13', code:'H-13', name:'Coccyx cushion seat', mrp:2279, in:'pillow', about:'Cut-out seat that takes pressure off the tailbone.', words:'tailbone'},
  {id:'h23', code:'H-23', name:'Ortho cushion seat', mrp:1754, in:'pillow', about:'Shaped seat that eases back and hip strain.'},
  {id:'i72', code:'I-72', name:'Round ring cushion seat', mrp:1613, in:'pillow', about:'Ring cushion for sitting with piles or after surgery.', words:'piles bawasir donut'},
  {id:'90104', code:'90104', name:'Elite pregnancy memory pillow', mrp:1378, in:'pillow', about:'Memory-foam support for the bump or lower back.'},
  {id:'90105', code:'90105', name:'Elite Ortho memory child pillow', mrp:1264, in:'pillow child', about:'Low memory-foam pillow for children aged 2 and up.', more:['Shaped for a child\'s head and shoulders.'], care:'under2', wide:50},
  {id:'i04', code:'I-04', name:'Wedge pillow', mrp:2452, in:'pillow', about:'Sloped pillow that raises your upper body in bed.', words:'acidity reflux'},
  {id:'i95', code:'I-95', name:'Bed back rest', mrp:2544, in:'pillow aid', about:'Frame that lets you sit up in bed.'},

  /* legs */
  {id:'i16', code:'I-16', name:'Compression stockings, below knee Classic', mrp:1028, sizes:S_XXL, fit:'calf', in:'legs', about:'For tired, swollen legs and varicose veins.', care:'stockings', words:'socks varicose veins'},
  {id:'i15', code:'I-15', name:'Compression stockings, mid thigh Classic', mrp:1400, sizes:S_XXL, fit:'thigh', in:'legs', about:'For swelling and varicose veins above the knee.', care:'stockings', words:'socks varicose veins'},
  {id:'i67', code:'I-67', name:'Medical compression stockings, knee high, pair', mrp:1546, sizes:S_XXL, fit:'mcs', in:'legs', about:'Class 2 stockings for varicose veins and swelling.', care:'stockings', words:'socks varicose veins'},
  {id:'i70', code:'I-70', name:'Medical compression stockings, thigh high, pair', mrp:2473, sizes:S_XXL, fit:'mcst', in:'legs', about:'Class 2 stockings that reach the thigh.', care:'stockings', words:'socks varicose veins'},
  {id:'i66', code:'I-66', name:'D.V.T. stockings, pair', kinds:{title:'Length', of:[['Knee high',996,'I-66'], ['Thigh high',1633,'I-69']]}, sizes:S_XL, fit:'mcs', in:'legs', about:'Worn after surgery or long bed rest to help prevent leg clots.', care:'doctor', words:'socks clot'},

  /* child */
  {id:'c01ch', code:'C-01', name:'Child arm sling, Tropical', mrp:464, in:'child', about:'Airy sling for a child\'s hurt arm.', fits:'22 to 28 in (56 to 71 cm) around the chest'},
  {id:'c06ch', code:'C-06', name:'Child arm sling, Baggy', mrp:505, in:'child', about:'Roomy elephant sling with space for a cast.', fits:'22 to 28 in (56 to 71 cm) around the chest'},
  {id:'c05ch', code:'C-05', name:'Child clavicle brace', mrp:626, in:'child', about:'Holds a child\'s shoulders back while a collarbone heals.', fits:'22 to 28 in (56 to 71 cm) around the chest', care:'doctor', words:'collarbone figure 8 hansli'},
  {id:'c02ch', code:'C-02', name:'Child shoulder immobilizer', mrp:886, in:'child', about:'Keeps a child\'s arm still against the body.', fits:'16 to 28 in (41 to 71 cm) around the chest', care:'doctor'},
  {id:'a33ch', code:'A-33', name:'Child posture corrector', mrp:999, in:'child', about:'Helps a child sit and stand straighter.', fits:'22 to 28 in (56 to 71 cm) around the chest'},
  {id:'b10ch', code:'B-10', name:'Child cervical orthosis (Philadelphia)', mrp:1309, in:'child', about:'Rigid collar that keeps a child\'s neck still.', fits:'a neck 2 to 2.5 in (5.1 to 6.4 cm) long, from breastbone to jaw', care:'doctor'},
  {id:'e03ch', code:'E-03', name:'Child wrist and forearm splint', mrp:716, side:'hand', in:'child', about:'Rests a child\'s wrist and forearm.', fits:'5.9 to 7.2 in (15 to 18.3 cm) around the forearm, 6 inches up from the wrist'},
  {id:'e29ch', code:'E-29', name:'Child hand resting splint', mrp:742, side:'hand', in:'child', about:'Keeps a child\'s hand in a rested position.', fits:'a palm 2.35 to 2.75 in (6 to 7 cm) wide', care:'doctor'},
  {id:'d02ch', code:'D-02', name:'Child ankle brace', mrp:859, in:'child', about:'Stops a child\'s ankle twisting.', fits:'5.2 to 7.2 in (13 to 18 cm) around the leg, 2 inches above the ankle'},
  {id:'d17ch', code:'D-17', name:'Child foot drop splint', mrp:1158, side:'foot', in:'child', about:'Holds a child\'s foot up when walking.', fits:'a foot 15.3 to 18.7 cm long (EU shoe size 25 to 30)', care:'doctor', words:'afo footdrop'},
  {id:'j15ch', code:'J-15', name:'Child knee wrap, hinged', mrp:1904, in:'child', about:'Wraparound knee support with side hinges.', fits:'11.8 to 14.8 in (30 to 37.6 cm) around the thigh, 6 inches above the knee'},
  {id:'d44ch', code:'D-44', name:'Child knee immobilizer', mrp:1080, in:'child', about:'Keeps a child\'s knee straight while it heals.', fits:'11.8 to 14.8 in (30 to 37.6 cm) around the thigh, 6 inches above the knee', care:'doctor'},
  {id:'k11', code:'K-11', name:'Child arch orthosis, pair', mrp:509, sizes:['Child 1','Child 2','Child 3'], fit:'shoech', in:'child foot', about:'Insoles that support a child\'s flat feet.', words:'flat foot insole sole'},
  {id:'l41', code:'L-41', name:'Child walker, all pods', mrp:2972, in:'child walk', about:'Walking frame for a child, with four rubber feet.', fits:'heights from 3 ft 8 in to 5 ft (115.8 to 152.5 cm)', care:'height'},
  {id:'g01ch', code:'G-01', name:'Child skin traction set', mrp:572, in:'child trac', about:'Leg traction set with a foam liner, child size.', care:'traction'},

  /* trac */
  {id:'g25', code:'G-25', name:'Cervical traction kit, sitting', mrp:2089, in:'trac neck', about:'Neck traction at home, used while you sit.', more:['Has a door pulley, head halter, spreader bar, cord and weight bag.'], care:'traction', words:'spondylitis ct'},
  {id:'g26', code:'G-26', name:'Cervical traction kit, sleeping', mrp:2434, in:'trac neck', about:'Neck traction set used lying down, with a weight bag.', care:'traction', wide:80, words:'spondylitis ct'},
  {id:'g24', code:'G-24', name:'Pelvic traction kit with weight bag', mrp:2935, sizes:S_XL, fit:'hip', in:'trac back', about:'Lower-back traction set with a hip belt, pulley and weight bag.', care:'traction', wide:100},
  {id:'g06', code:'G-06', name:'Pelvic traction belt', mrp:803, sizes:S_XL, fit:'hip', in:'trac back', about:'Hip belt for lower-back traction.', care:'traction', wide:50},
  {id:'g05', code:'G-05', name:'Leg traction brace', mrp:721, sizes:S_XL, fit:'calf', in:'trac', about:'Leg brace that connects to a traction weight.', care:'traction', wide:100},
  {id:'g01', code:'G-01', name:'Skin traction set', mrp:572, sizes:['Child','Adult'], in:'trac', about:'Leg traction set with a foam liner.', care:'traction', wide:50},
  {id:'g20', code:'G-20', name:'Traction weight bag', mrp:487, in:'trac', about:'Fill it with water or sand to set the weight.', care:'traction'},

  /* ex */
  {id:'h05', code:'H-05', name:'Exercising ball, PU', kinds:{title:'Type', of:[['Neuro',144,'H-05'], ['Ortho',144,'H-05']], ask:1}, in:'ex', about:'Squeeze ball that helps rebuild hand grip.', words:'stress squeeze ball'},
  {id:'h27', code:'H-27', name:'Exercising gel ball', kinds:{title:'Firmness', of:[['Red, medium',306,'H-27'], ['Blue, firm',306,'H-27']]}, in:'ex', about:'Gel ball for hand and finger strength.', words:'stress squeeze ball'},
  {id:'h01', code:'H-01', name:'Weight cuff', kinds:{title:'Weight', of:[['½ kg',699,'H-01'], ['1 kg',1084,'H-02'], ['2 kg',1523,'H-03']]}, in:'ex', about:'Weighted cuff for arm and leg exercises.', fits:'5 to 12 in (12.7 to 30.5 cm) around the wrist'},
  {id:'h14', code:'H-14', name:'Tyroband', kinds:{title:'Resistance', of:[['1.4 kg',508,'H-14'], ['1.7 kg',508,'H-15'], ['2.1 kg',508,'H-16'], ['3.1 kg',763,'H-17'], ['4.7 kg',763,'H-18']]}, in:'ex', about:'Stretch band for strengthening exercises.', wide:50, words:'theraband resistance elastic exercise band'},

  /* aid */
  {id:'m01', code:'M-01', name:'Tynocrepe bandage, 4 metres', kinds:{title:'Width', of:[['6 cm',225,'M-01'], ['8 cm',269,'M-02'], ['10 cm',318,'M-03'], ['15 cm',450,'M-04']]}, in:'aid', about:'Stretch crepe bandage for sprains and swelling.', words:'crepe bandage patti'},
  {id:'c15', code:'C-15', name:'Cast cover for leg, below knee', mrp:460, in:'aid', about:'Keeps a leg cast dry in the bath.', fits:'12 to 20 in (30 to 51 cm) around the leg, just below the knee', words:'plaster waterproof'},
  {id:'c16', code:'C-16', name:'Cast cover for leg, above knee', mrp:898, in:'aid', about:'Keeps a long leg cast dry in the bath.', fits:'14 to 28 in (36 to 71 cm) around the leg, just above the cast', words:'plaster waterproof'},
  {id:'c19', code:'C-19', name:'Cast cover for arm', mrp:428, in:'aid arm', about:'Keeps an arm cast dry in the bath.', fits:'9.5 to 17.5 in (24.1 to 44.5 cm) around the widest part of the upper arm', words:'plaster waterproof'},
  {id:'i09', code:'I-09', name:'Ortho stockinette, 10 metres', kinds:{title:'Width', of:[['50 mm',382,'I-09'], ['75 mm',626,'I-10'], ['100 mm',734,'I-11'], ['125 mm',1069,'I-12']]}, in:'aid', about:'Cotton tube worn under a plaster cast.', words:'plaster stockinet'},
  {id:'i59', code:'I-59', name:'Scrotal support', mrp:528, sizes:S_XL, fit:'scrotal', in:'aid', about:'Gives support after surgery or injury.'},
  {id:'i85', code:'I-85', name:'Compression garment, face open hood', mrp:983, sizes:REG_PLUS, fit:'face', in:'aid', about:'Worn on the face and chin after surgery.', care:'doctor', words:'chin liposuction surgery'},
  {id:'i65', code:'I-65', name:'Restrainer', mrp:424, in:'aid', about:'Padded cuff that stops a patient pulling at tubes.', fits:'5 to 12 in (12.7 to 30.5 cm) around the wrist', care:'restrain'},
  {id:'i01', code:'I-01', name:'Tourniquet', mrp:55, sizes:['Small','Large'], fit:'tq', in:'aid', about:'Arm band used when drawing blood.', care:'tourniquet'},];
