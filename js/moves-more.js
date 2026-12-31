/* =====================================================================
   MORE EXERCISES, added to the families in moves-data.js.
   @ English name of the family      (or, to start a new one:  @ muscle key | Arabic | English)
   id | tool | English name | how (Arabic) | how (English)
   id with 4 digits: has a drawing in assets/moves/. n..: no drawing.
   t..: held for seconds.  c..: done for minutes.
   ===================================================================== */
const MORE = `
@ Flat Chest
0082 | BB | Wide-Grip Bench Press | مسكة أوسع من العادي، ونزّل البار لنص صدرك وادفع. | Grip wider than usual, lower to mid-chest and press.
0068 | DB | One-Arm Dumbbell Bench Press | دامبل واحد في إيد، وشد بطنك عشان جسمك ميلفش. | Press one dumbbell and brace so your body doesn't turn.
@ Incline (Upper Chest)
0059 | DB | Incline Hammer Press | البنش مايل وكفوفك قصاد بعض. نزّل وادفع لفوق. | On an incline bench with palms facing each other, lower and press.
0062 | DB | Incline Dumbbell Fly | البنش مايل. افتح دراعك وكوعك متني سنة، واقفل فوق صدرك. | On an incline bench, open your arms with soft elbows, then close over your chest.
0044 | BN | Incline Band Press | الأستك ورا ضهرك على بنش مايل، وادفع لفوق. | Band behind you on an incline bench, press up.
n01 | MC | Incline Machine Press | ظبط الكرسي عشان المقابض تبقى قصاد أعلى صدرك، وادفع لفوق. | Set the seat so the handles meet your upper chest, then press.
n02 | CB | Low-to-High Cable Fly | الكابل من تحت. ارفع إيدك لقدام وفوق لحد مستوى وشك. | From low pulleys, bring your hands up and together to face height.
@ Decline (Lower Chest)
0053 | DB | Decline Dumbbell Fly | البنش مايل لتحت. افتح دراعك ببطء واقفل فوق صدرك. | On a decline bench, open your arms slowly and close over your chest.
0083 | BB | Wide-Grip Decline Press | بنش مايل لتحت ومسكة واسعة. نزّل البار لأسفل صدرك وادفع. | On a decline bench with a wide grip, lower to the lower chest and press.
@ Fly & Push-Up
n03 | MC | Pec Deck (Butterfly) | ضهرك في المسند. اقفل المقابض قدام صدرك وارجع ببطء. | Back on the pad, bring the handles together in front of your chest, return slowly.
0050 | BN | Band Crossover | الأستك مثبت وراك. ضم إيدك قدام صدرك وارجع ببطء. | Band fixed behind you, bring your hands together in front of your chest.
0076 | BW | Stability Ball Push-Up | إيدك أو رجلك على الكورة، وجسمك خط واحد طول الحركة. | Push up with the ball for support, keeping your body in one line.
n04 | BW | Knee Push-Up | ركبتك على الأرض وجسمك مفرود من الركبة للكتف. انزل واطلع. | Knees down, body straight from knees to shoulders. Lower and push.
@ Vertical Pull
n05 | CB | Wide-Grip Lat Pulldown | مسكة أوسع من كتفك. اسحب البار لأعلى صدرك وكوعك لتحت. | Grip wider than your shoulders and pull the bar to your upper chest.
n06 | MC | Assisted Pull-Up | ركبتك على المسند، والوزن هنا بيساعدك. اسحب نفسك لفوق. | Knees on the pad. The weight helps you, so more weight is easier.
n07 | BW | Chin-Up | كفك ناحيتك. اسحب نفسك لحد ما دقنك تعدي البار. | Palms facing you, pull until your chin passes the bar.
0091 | BW | Wide-Grip Pull-Up | مسكة واسعة، واسحب كوعك لتحت وانزل ببطء. | Wide grip, drive your elbows down, then lower slowly.
@ Row
n08 | BB | Bent-Over Barbell Row | ميل لقدام وضهرك مفرود، واسحب البار لبطنك. | Hinge forward with a flat back and row the bar to your stomach.
n09 | DB | One-Arm Dumbbell Row | إيد وركبة على البنش. اسحب الدامبل ناحية وسطك. | One hand and knee on the bench, row the dumbbell toward your hip.
n10 | MC | Machine Row | صدرك على المسند، واسحب المقابض وضم لوح كتفك. | Chest on the pad, pull the handles and squeeze your shoulder blades.
n11 | DB | Chest-Supported Dumbbell Row | نام على بطنك على بنش مايل، واسحب الدامبلز لوسطك. | Lie face down on an incline bench and row the dumbbells to your hips.
0094 | BN | Band Upright Row | اقف على الأستك واسحبه لفوق وكوعك أعلى من إيدك. | Stand on the band and pull up with elbows above your hands.
@ Lat Isolation
0045 | BB | Barbell Pullover | نام على البنش، ونزّل البار ورا راسك بكوع متني سنة وارجع. | Lie on the bench, lower the bar behind your head with soft elbows, and return.
@ Overhead Press
n12 | DB | Dumbbell Shoulder Press | الدامبلز جنب ودانك. ادفع لفوق من غير ما تقوّس ضهرك. | Dumbbells beside your ears, press up without arching your back.
n13 | MC | Machine Shoulder Press | المقابض في مستوى كتفك. ادفع لفوق وانزل ببطء. | Handles at shoulder height, press up and lower slowly.
n14 | DB | Arnold Press | ابدأ وكفك ناحية وشك، ولف إيدك لبره وإنت بتدفع. | Start with palms facing you and turn them out as you press.
n15 | BB | Standing Overhead Press | اقف وشد بطنك، وادفع البار من أعلى صدرك لفوق راسك. | Stand tall, brace, and press the bar from your upper chest overhead.
n16 | SM | Smith Machine Shoulder Press | البنش تحت البار. نزّله لمستوى دقنك وادفع. | Bench under the bar, lower to chin height and press.
0031 | DB | Incline Shoulder Press | ضهرك على بنش مايل، وادفع الدامبلز لفوق. | Back on an incline bench, press the dumbbells up.
@ Side Delts
n17 | CB | Cable Lateral Raise | الكابل من تحت. ارفع دراعك على الجنب لمستوى كتفك. | From a low pulley, raise your arm to the side to shoulder height.
n18 | MC | Machine Lateral Raise | كوعك على المساند، وارفع لمستوى كتفك. | Elbows on the pads, raise to shoulder height.
0016 | DB | Dumbbell Upright Row | اسحب الدامبلز قدام جسمك لحد أسفل صدرك، وكوعك هو اللي يعلى. | Pull the dumbbells up your front to the lower chest, elbows leading.
@ Front Delts
n19 | BB | Barbell Front Raise | ارفع البار قدامك لمستوى كتفك وانزل ببطء. | Raise the bar in front to shoulder height, lower slowly.
n20 | DB | Plate Front Raise | امسك الطارة من الجنبين وارفعها قدامك لمستوى كتفك. | Hold a plate by its sides and raise it to shoulder height.
@ Rear Delts
n21 | CB | Face Pull | الحبل في مستوى وشك. اسحبه ناحية وشك وافتح إيدك لبره. | Rope at face height, pull toward your face and open your hands.
n22 | MC | Reverse Pec Deck | صدرك على المسند، وافتح دراعك لورا. | Chest on the pad, open your arms back.
0023 | DB | Lying Rear Delt Raise | نام على بطنك على البنش وارفع الدامبلز على الجنب. | Lie face down on the bench and raise the dumbbells to the sides.
0024 | DB | Rear Delt Dumbbell Row | ميل واسحب الدامبل وكوعك مفتوح على الجنب. | Bend over and row with the elbow flared to the side.
0028 | BB | Rear Delt Barbell Row | ميل واسحب البار ناحية أعلى صدرك وكوعك مفتوح. | Bend over and row the bar toward your upper chest, elbows out.
0035 | CB | Seated Rear Delt Cable Raise | اقعد وميل لقدام، وارفع الكابلات على الجنب. | Sit, lean forward and raise the cables to the sides.
0020 | BN | Band Rear Fly | امسك الأستك قدامك وافتح دراعك على الجنب. | Hold the band in front and open your arms.
@ Rotator Cuff
n23 | CB | Cable External Rotation | كوعك لازق في جنبك، ولف إيدك لبره بوزن خفيف. | Elbow at your side, turn your hand outward with a light weight.
n24 | BN | Band Pull-Apart | دراعك مفرود قدامك، وشد الأستك لحد ما يلمس صدرك. | Arms straight in front, pull the band apart to your chest.
@ Shrug
t01 | DB | Farmer's Walk | امسك وزن تقيل في كل إيد وامشي وضهرك مفرود. | Hold a heavy weight in each hand and walk tall.
@ Curl
0226 | BB | EZ-Bar Curl | بار الزجزاج أريح للرسغ. ارفع وكوعك ثابت جنبك. | The angled bar is easier on the wrists. Curl with elbows still.
0223 | DB | Alternating Dumbbell Curl | ارفع دراع وبعدين التاني من غير مرجحة. | Curl one arm, then the other, without swinging.
0243 | DB | Seated Dumbbell Curl | اقعد وضهرك مفرود، وارفع الدامبلز وكوعك ثابت. | Sit tall and curl with your elbows still.
0250 | BB | Wide-Grip Barbell Curl | مسكة أوسع من كتفك، وارفع ببطء. | Grip wider than your shoulders and curl slowly.
0219 | BB | Close-Grip Barbell Curl | مسكة أضيق من كتفك، وارفع وكوعك جنبك. | Grip narrower than your shoulders and curl.
0222 | BB | Drag Curl | اسحب البار لفوق وهو لازق في جسمك، وكوعك يرجع لورا. | Drag the bar up your body as your elbows move back.
0247 | CB | One-Arm Cable Curl | الكابل من تحت، وارفع بدراع واحد. | From a low pulley, curl one arm at a time.
@ Preacher Curl
0249 | DB | Dumbbell Preacher Curl | دراعك على المسند. ارفع وانزل من غير ما تفرد كوعك بعنف. | Arms on the pad, curl and lower without snapping straight.
0237 | DB | One-Arm Preacher Curl | دراع واحد على المسند، وارفع ببطء. | One arm on the pad, curl slowly.
0245 | BB | Spider Curl | صدرك على المسند ودراعك نازل لتحت، وارفع البار. | Chest on the pad, arms hanging, curl the bar.
@ Hammer Curl
0221 | DB | Cross-Body Hammer Curl | كفك لجوه، وارفع الدامبل ناحية الكتف التاني. | Palm in, curl the dumbbell toward the opposite shoulder.
0213 | DB | Alternating Hammer Curl | كفوفك قصاد بعض، وارفع دراع بعد دراع. | Palms facing each other, curl one arm at a time.
0240 | DB | Preacher Hammer Curl | دراعك على المسند وكفك لجوه، وارفع. | Arm on the pad, palm in, and curl.
@ Isolation
0229 | CB | High Cable Curl | نام على البنش تحت كابل عالي، واتني البار ناحية جبهتك وكوعك ثابت. | Lie on a bench under a high pulley and curl the bar toward your forehead.
0232 | CB | Lying Cable Curl | نام على ضهرك قدام الكابل، وارفع وكوعك ثابت. | Lie on your back at the pulley and curl with still elbows.
0238 | CB | Overhead Cable Curl | اقف بين كابلين عاليين ودراعك مفتوح، واتني إيدك ناحية راسك. | Stand between two high pulleys, arms open, and curl toward your head.
@ Pushdown
0207 | CB | V-Bar Pushdown | كوعك جنبك، وادفع لتحت لحد ما دراعك يتفرد. | Elbows at your sides, push down until your arms are straight.
0166 | CB | One-Arm Cable Extension | دراع واحد، وكوعك ثابت طول الحركة. | One arm at a time, with the elbow still.
@ Overhead Extension
0193 | BB | Seated Overhead Barbell Extension | اقعد ونزّل البار ورا راسك وكوعك لقدام، وافرد. | Sit, lower the bar behind your head, elbows forward, and extend.
@ Skull Crusher
n25 | BB | EZ-Bar Skull Crusher | نزّل البار ناحية جبهتك وكوعك ثابت، وافرد. | Lower the bar toward your forehead with still elbows, then extend.
0170 | BB | Decline EZ-Bar Extension | على بنش مايل لتحت، نزّل البار ورا راسك وافرد. | On a decline bench, lower the bar toward your head and extend.
0169 | DB | Decline Dumbbell Extension | على بنش مايل لتحت، نزّل الدامبلز جنب راسك وافرد. | On a decline bench, lower the dumbbells beside your head and extend.
0178 | CB | Lying Low-Cable Extension | نام على ضهرك والكابل ورا راسك، وافرد دراعك وكوعك ثابت. | Lie on your back with the low pulley behind your head and extend your arms.
0175 | BB | JM Press | نزّل البار ناحية رقبتك وكوعك لقدام، وادفع. بوزن خفيف الأول. | Lower the bar toward your neck with elbows forward, then press. Start light.
0203 | DB | Tate Press | الدامبلز فوق صدرك وكوعك لبره، ونزّلهم لصدرك وافرد. | Dumbbells over your chest, elbows out, lower to the chest and extend.
@ Dips & Close Grip
0188 | BW | Close-Hand Push-Up | إيدك قريبة من بعض تحت صدرك، وكوعك جنب جسمك. | Hands close under your chest, elbows near your body.
0190 | BB | Reverse-Grip Bench Press | كفك ناحيتك، ونزّل البار لأسفل صدرك وادفع. خلي حد يسندك. | Palms toward you, lower to the lower chest and press. Use a spotter.
@ Kickback
0197 | DB | Two-Arm Kickback | ميل وكوعك جنبك، وافرد الدراعين لورا مع بعض. | Bend over, elbows at your sides, extend both arms back.
0191 | DB | Seated One-Arm Kickback | اقعد وميل لقدام، وافرد دراع واحد لورا وكوعك ثابت. | Sit, lean forward and extend one arm back with a still elbow.
0192 | DB | Seated Two-Arm Kickback | اقعد وميل لقدام، وافرد الدراعين لورا مع بعض. | Sit, lean forward and extend both arms back.
n26 | CB | Cable Triceps Kickback | ميل قدام الكابل، وافرد دراعك لورا وكوعك ثابت. | Bend over at a low pulley and extend your arm back.
@ Reverse Curl
n27 | BB | Reverse Barbell Curl | كفك لتحت، وارفع البار ورسغك مفرود. | Palms down, curl the bar with straight wrists.
@ forearms | الرسغ والقبضة | Wrists & Grip
n28 | DB | Dumbbell Wrist Curl | ساعدك على رجلك وكفك لفوق، وحرك رسغك بس. | Forearm on your thigh, palm up, move only the wrist.
n29 | BB | Barbell Wrist Curl | ساعدك على البنش وكفك لفوق، واتني رسغك لفوق. | Forearms on the bench, palms up, curl your wrists.
n30 | DB | Reverse Wrist Curl | ساعدك على رجلك وكفك لتحت، وارفع ضهر إيدك. | Forearm on your thigh, palm down, lift the back of your hand.
t02 | BW | Dead Hang | اتعلق في العقلة ودراعك مفرود واثبت. | Hang from the bar with straight arms and hold.
@ Crunch
0295 | BW | Stability Ball Crunch | ضهرك على الكورة، وارفع كتفك بعضلات بطنك. | Back on the ball, lift your shoulders with your abs.
n31 | MC | Machine Crunch | اقعد وامسك المقابض، واتني لقدام ببطنك مش بإيدك. | Sit, hold the handles and curl forward with your abs, not your arms.
@ Leg Raise
n32 | BW | Hanging Leg Raise | اتعلق في العقلة وارفع رجلك لقدام من غير مرجحة. | Hang from the bar and raise your legs without swinging.
n33 | MC | Captain's Chair Knee Raise | ساعدك على المساند، وارفع ركبتك ناحية صدرك. | Forearms on the pads, raise your knees toward your chest.
0296 | BW | Stability Ball Pull-In | إيدك على الأرض ورجلك على الكورة، واسحب ركبتك لصدرك. | Hands on the floor, feet on the ball, pull your knees in.
@ Obliques
0293 | BW | Decline Oblique Crunch | على بنش مايل، اطلع ولف كوعك ناحية الركبة التانية. | On a decline bench, crunch up and turn an elbow to the opposite knee.
n34 | DB | Russian Twist | اقعد وميل لورا سنة، ولف الوزن من جنب لجنب. | Sit, lean back a little and turn the weight side to side.
n35 | CB | Cable Woodchop | لف جذعك واسحب الكابل بالورب من فوق لتحت. | Turn your trunk and pull the cable diagonally from high to low.
@ Rollout
n36 | BW | Ab Wheel Rollout | على ركبتك، ازحلق العجلة لقدام وارجع وضهرك ميقوّسش. | From your knees, roll out and back without arching your back.
@ abs | الثبات | Core Stability
t03 | BW | Plank | على ساعدك وصوابع رجلك، وجسمك خط واحد واثبت. | On forearms and toes, hold your body in one line.
n37 | BW | Mountain Climber | وضع الضغط، وبدّل ركبتك ناحية صدرك بسرعة. | In a push-up position, drive your knees in by turns.
n38 | BW | Dead Bug | نام على ضهرك، ونزّل دراع والرجل العكسية وضهرك لازق في الأرض. | On your back, lower one arm and the opposite leg, back flat on the floor.
@ Deadlift
n39 | BB | Sumo Deadlift | رجلك واسعة وإيدك جوه ركبتك، واطلع بالبار وضهرك مفرود. | Wide stance, hands inside your knees, lift with a flat back.
n40 | BB | Rack Pull | البار على مستوى الركبة، واسحبه لحد ما تقف مفرود. | From knee height, pull the bar until you stand tall.
@ Back Extension
0104 | BW | Stability Ball Back Extension | بطنك على الكورة، وارفع صدرك لحد ما جسمك يتفرد. | Stomach on the ball, lift your chest until your body is straight.
n41 | MC | Back Extension Machine | المسند ورا ضهرك، وادفع لورا ببطء. | Pad behind your back, push back slowly.
n42 | BW | Bird Dog | على إيدك وركبتك، مد دراع والرجل العكسية واثبت لحظة. | On hands and knees, reach one arm and the opposite leg, pause.
@ Hip Lift
n43 | BB | Barbell Hip Thrust | كتفك على البنش والبار على حوضك. ارفع حوضك واعصر فوق. | Shoulders on the bench, bar on your hips. Lift and squeeze at the top.
n44 | MC | Hip Thrust Machine | المسند على حوضك، وادفع لفوق واعصر. | Pad on your hips, push up and squeeze.
n45 | CB | Cable Pull-Through | ضهرك للكابل والحبل بين رجلك، وزق حوضك لقدام. | Back to the pulley, rope between your legs, drive your hips forward.
n46 | BN | Banded Side Walk | الأستك فوق ركبتك، وامشي بالجنب وإنت نازل سنة. | Band above your knees, step sideways in a slight squat.
@ Squat
n47 | DB | Goblet Squat | امسك الدامبل قدام صدرك وانزل بين رجلك. | Hold the dumbbell at your chest and squat between your legs.
0152 | DB | Plie Squat | رجلك واسعة وصوابعك لبره، والدامبل بين رجلك. | Wide stance, toes out, dumbbell between your legs.
0136 | DB | Dumbbell Box Squat | انزل لحد ما تلمس البنش واطلع من غير ما تقعد. | Squat until you touch the bench, then stand.
0133 | BB | Barbell Box Squat | انزل بالبار لحد ما تلمس البنش واطلع. | Squat to the bench and stand up.
0160 | BB | Wide-Stance Squat | رجلك أوسع من كتفك، وركبتك في اتجاه صوابعك. | Feet wider than your shoulders, knees in line with your toes.
0125 | BB | Barbell Hack Squat | البار ورا رجلك، واطلع وضهرك مفرود. | Bar behind your legs, stand up with a flat back.
0151 | BB | Overhead Squat | البار فوق راسك ودراعك مفرود. للمتقدمين وبوزن خفيف. | Bar overhead with locked arms. For advanced lifters, start light.
0161 | BB | Zercher Squat | البار في ثنية كوعك، وانزل وجذعك مفرود. | Bar in the crook of your elbows, squat with an upright trunk.
0126 | SM | Smith Machine Hack Squat | رجلك لقدام سنة من البار، وانزل ببطء. | Feet slightly in front of the bar, lower slowly.
0155 | BN | Band Squat | اقف على الأستك وامسكه عند كتفك، وانزل واطلع. | Stand on the band, hold it at your shoulders and squat.
n48 | BW | Bodyweight Squat | انزل كإنك بتقعد على كرسي، وكعبك على الأرض. | Sit back as if onto a chair, heels down.
t04 | BW | Wall Sit | ضهرك على الحيطة وركبتك 90 درجة، واثبت. | Back on the wall, knees at 90 degrees, hold.
@ Leg Machines
0143 | MC | Narrow-Stance Leg Press | رجلك قريبة من بعض على اللوح، وانزل من غير ما حوضك يترفع. | Feet close on the plate, lower without your hips lifting.
n49 | MC | Single-Leg Press | رجل واحدة، ووزن أقل من نص المعتاد في الأول. | One leg at a time. Start with less than half your usual weight.
@ Lunge
n50 | DB | Bulgarian Split Squat | رجلك اللي ورا على البنش، وانزل على اللي قدام. | Back foot on the bench, lower on the front leg.
0129 | DB | Dumbbell Reverse Lunge | خد خطوة لورا وانزل، وارجع بكعب الرجل اللي قدام. | Step back and lower, then drive through the front heel.
0128 | BB | Barbell Reverse Lunge | البار على ضهرك، وخطوة لورا وانزل. | Bar on your back, step back and lower.
0131 | BB | Barbell Side Squat | رجلك واسعة، وانزل على رجل والتانية مفرودة. | Wide stance, squat onto one leg with the other straight.
n51 | SM | Smith Machine Lunge | رجل قدام ورجل ورا تحت البار، وانزل رأسي. | One foot forward, one back under the bar, lower straight down.
n52 | BW | Bodyweight Lunge | خطوة لقدام وانزل لحد ما الركبة اللي ورا تقرب من الأرض. | Step forward and lower until the back knee nears the floor.
@ Leg Curl
n53 | BW | Nordic Curl | رجلك مثبتة، وانزل بجسمك لقدام أبطأ ما تقدر. | Feet held down, lower your body forward as slowly as you can.
n54 | BW | Stability Ball Leg Curl | كعبك على الكورة وحوضك مرفوع، واسحب الكورة ناحيتك. | Heels on the ball, hips up, pull the ball in.
@ Hip Hinge
n55 | DB | Dumbbell Romanian Deadlift | رجّع حوضك لورا والدامبلز قريبة من رجلك، وضهرك مفرود. | Push your hips back, dumbbells close to your legs, back flat.
n56 | DB | Single-Leg Romanian Deadlift | على رجل واحدة، ميل لقدام والتانية ترجع لورا. | On one leg, hinge forward as the other goes back.
0102 | SM | Smith Machine Good Morning | البار على ضهرك، وميل من حوضك وضهرك مفرود. | Bar on your back, hinge at the hips with a flat back.
n57 | DB | Kettlebell Swing | زق حوضك لقدام عشان الوزن يطلع، مش بدراعك. | Snap your hips forward to swing the weight, not your arms.
@ Adduction
n58 | BN | Band Hip Adduction | الأستك في رجلك، وضمها ناحية التانية. | Band around your ankle, pull that leg toward the other.
@ Standing
n59 | DB | Dumbbell Calf Raise | دامبل في كل إيد، واطلع على صوابعك وانزل ببطء. | A dumbbell in each hand, rise onto your toes, lower slowly.
n60 | SM | Smith Machine Calf Raise | صوابعك على درجة تحت البار، واطلع وانزل. | Toes on a step under the bar, rise and lower.
n61 | BW | Single-Leg Calf Raise | على رجل واحدة وامسك في حاجة، واطلع على صوابعك. | On one leg with support, rise onto your toes.
0274 | BN | Band Calf Raise | الأستك تحت رجلك ومشدود، واطلع على صوابعك. | Band under your feet, rise onto your toes.
@ Seated
0272 | BB | Seated Barbell Calf Raise | البار على ركبتك بفوطة تحته، وارفع كعبك. | Bar on your knees over a towel, lift your heels.
# cardio | الكارديو والإحماء | Cardio & Warm-Up
@ cardio | أجهزة الكارديو | Cardio Machines
c01 | CD | Treadmill Walk | مشي سريع تقدر تتكلم معاه. متسندش على المقابض. | A brisk pace you can still talk at. Don't lean on the rails.
c02 | CD | Incline Treadmill Walk | علّي الميل وقلل السرعة، وامشي من غير ما تمسك. | Raise the incline, lower the speed, and don't hold on.
c03 | CD | Treadmill Run | ابدأ مشي 3 دقايق وزود السرعة بالتدريج. | Walk 3 minutes first, then build up speed.
c04 | CD | Stationary Bike | الكرسي في مستوى حوضك، وركبتك متتفردش على الآخر. | Seat at hip height, with a slight knee bend at the bottom.
c05 | CD | Elliptical | ضهرك مفرود، وزق بكعبك مش بصوابعك. | Stand tall and push through your heels.
c06 | CD | Stair Climber | خطوة كاملة وضهرك مفرود، ومتتعلقش في المقابض. | Full steps, tall back, no hanging on the handles.
c07 | CD | Rowing Machine | زق برجلك الأول، وبعدين ضهرك، وبعدين دراعك. | Push with your legs, then your back, then your arms.
@ cardio | من غير أجهزة | No Machines
c08 | CD | Walking | مشي عادي أو سريع بره أو في البيت. | Easy or brisk, outdoors or at home.
c09 | CD | Running | ابدأ بسرعة مريحة وزود بالتدريج. | Start easy and build up.
c10 | CD | Jump Rope | نطة صغيرة على صوابعك، والحركة من رسغك. | Small hops on your toes, turning from the wrists.
c11 | CD | HIIT Intervals | شوية مجهود عالي وشوية راحة، زي ما الكابتن يحددلك. | Hard and easy bouts, as your coach sets them.
c12 | CD | Swimming | سباحة مستمرة بسرعة مريحة. | Steady swimming at a comfortable pace.
n62 | BW | Burpee | انزل ضغط، وارجع واقف، ونط لفوق. | Drop to a push-up, come back up, and jump.
n63 | BW | Jumping Jack | افتح رجلك ودراعك مع النطة واقفل. | Jump your feet and arms out, then in.
@ cardio | إحماء واستطالة | Warm-Up & Stretching
c13 | CD | Dynamic Warm-Up | حركات خفيفة للمفاصل اللي هتتمرن عليها قبل الأوزان. | Light movement for the joints you'll train, before lifting.
c14 | CD | Stretching | اثبت في كل وضع 20 لـ 30 ثانية من غير وجع. | Hold each position 20 to 30 seconds, without pain.
c15 | CD | Foam Rolling | لف العضلة على الأسطوانة ببطء، وبلاش على المفاصل. | Roll the muscle slowly, never over a joint.
`;
{ let into;
  for (const line of MORE.trim().split('\n')) {
    const c = line.replace(/^[#@] /, '').split(' | ').map(x => x.trim());
    if (line[0] === '#') MOVES.push({ k: c[0], ar: c[1], en: c[2], glow: [], yaw: 0, y: 0, dist: 4.6, g: [] });
    else if (line[0] !== '@') into.v.push({ id: c[0], tool: c[1], name: c[2], how: { ar: c[3], en: c[4] } });
    else if (c.length > 1) MOVES.find(m => m.k === c[0]).g.push(into = { ar: c[1], en: c[2], v: [] });
    else into = MOVES.flatMap(m => m.g).find(g => g.en === c[0]);
  } }
Object.assign(TOOLS, { BN: ['أستك', 'Band'], CD: ['كارديو', 'Cardio'] });
/* one exercise by its id */
const MOVE = Object.fromEntries(MOVES.flatMap(m => m.g.flatMap(g => g.v.map(v => [v.id, { ...v, ar: g.ar, m: m.k }]))));
const drawn = id => /^\d{4}$/.test(id);
const unitOf = id => /^c\d/.test(id) ? 'min' : /^t\d|^0113$/.test(id) ? 'sec' : 'reps';
