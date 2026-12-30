/* =====================================================================
   THE EXERCISES. To add or change one, edit the lines below:
   # muscle key | Arabic | English | parts lit on the 3D body | turn | height | distance
   ## exercise family: Arabic | English
   drawing | tool | English name | how (Arabic) | watch out (Arabic) | how (English) | watch out (English)
   Tools: DB dumbbell, MC machine, CB cable, BB barbell, SM Smith machine, BW bodyweight
   Drawings: assets/moves/, from Everkinetic (CC BY-SA 4.0), recoloured.
   ===================================================================== */
const MOVES = `
# chest | الصدر | Chest | chest | 0 | .5 | 2.7
## الصدر المستوي | Flat Chest
0055 | DB | Dumbbell Bench Press | نام على البنش ورجلك ثابتة. نزّل الدامبلز لجنب صدرك، وبعدين ادفع لفوق لحد ما دراعك يتفرد. | لوحي الكتف لورا، والكوع مايل حوالي 45 درجة مش مفتوح على الآخر. | Lie on the bench with your feet planted. Lower the dumbbells beside your chest, then press up until your arms are straight. | Keep your shoulder blades back and your elbows at about 45 degrees, not flared out.
0066 | MC | Machine Chest Press | ظبط الكرسي عشان المقابض تبقى في مستوى نص صدرك. ادفع لقدام وارجع ببطء. | ضهرك لازق في المسند، ومتقفلش الكوع بعنف في الآخر. | Set the seat so the handles line up with mid-chest. Press forward, then return slowly. | Keep your back on the pad and don't snap your elbows straight.
0057 | CB | Flat Bench Cable Fly | نام على البنش بين الكابلين. افتح دراعك وكوعك متني حاجة بسيطة، وبعدين اقفل فوق صدرك. | زاوية الكوع ثابتة طول الحركة. الشغل من الصدر مش من الدراع. | Lie between two low cables. Open your arms with a slight elbow bend, then bring your hands together over your chest. | Keep the elbow angle fixed. Your chest does the work, not your arms.
0042 | BB | Barbell Bench Press | امسك البار أوسع من كتفك حاجة بسيطة. نزّله لنص صدرك وادفعه لفوق. | خلي حد يسندك في الأوزان التقيلة، ومتنططش البار على صدرك. | Grip slightly wider than your shoulders. Lower the bar to mid-chest and press it up. | Use a spotter for heavy sets, and never bounce the bar off your chest.
0078 | SM | Smith Machine Bench Press | ظبط البنش عشان البار ينزل على نص صدرك. لف البار من الخطاف، انزل وادفع. | جرّب المسار من غير وزن الأول، وظبط مسامير الأمان. | Place the bench so the bar lands on mid-chest. Unhook, lower, and press. | Test the path without weight first, and set the safety stops.
## الصدر العالي | Incline (Upper Chest)
0061 | DB | Incline Dumbbell Press | البنش على 30 لـ 45 درجة. نزّل الدامبلز لجنب أعلى صدرك وادفع لفوق. | كل ما الزاوية تعلى، الكتف بياخد شغل أكتر من الصدر. | Set the bench to 30 to 45 degrees. Lower the dumbbells beside your upper chest and press up. | The steeper the bench, the more your shoulders take over.
0081 | SM | Incline Smith Machine Press | البنش مايل تحت البار. نزّل البار لأعلى صدرك وادفع في نفس المسار. | متخليش البار ينزل على رقبتك. | Put an incline bench under the bar. Lower it to your upper chest and press along the same path. | Make sure the bar never travels toward your neck.
0060 | CB | Incline Cable Fly | بنش مايل بين الكابلين. افتح دراعك على الجنب واقفل فوق أعلى صدرك. | انزل لحد ما تحس بشد خفيف بس، من غير ما كتفك يوجعك. | Use an incline bench between two low cables. Open wide, then close above your upper chest. | Only open to a light stretch. Stop before your shoulder hurts.
0043 | BB | Incline Barbell Press | نزّل البار لأعلى صدرك وادفعه فوق عينك. | رجلك ثابتة، ومترفعش مقعدتك من على البنش. | Lower the bar to your upper chest and press it up over your eyes. | Keep your feet planted and your hips on the bench.
## الصدر السفلي | Decline (Lower Chest)
0052 | DB | Decline Dumbbell Press | ثبّت رجلك في البنش المايل لتحت. نزّل الدامبلز لجنب أسفل صدرك وادفع. | خد الدامبلز ورجّعهم بمساعدة حد لو الوزن تقيل. | Lock your feet on the decline bench. Lower the dumbbells beside your lower chest and press. | Have someone hand you heavy dumbbells and take them back.
0085 | MC | Decline Chest Press Machine | المقابض في مستوى أسفل صدرك. ادفع لقدام ولتحت وارجع ببطء. | كتفك لتحت، بعيد عن ودنك. | Line the handles up with your lower chest. Press forward and down, then return slowly. | Keep your shoulders down, away from your ears.
0048 | CB | Cable Crossover | اقف بين الكابلين وميل حاجة بسيطة. نزّل إيديك لتحت لحد ما تقفل قدام وسطك. | متهزش جسمك عشان تكمل العدة. | Stand between high cables and lean in slightly. Sweep your hands down until they meet in front of your hips. | Don't swing your body to finish the rep.
0051 | BB | Decline Barbell Press | ثبّت رجلك كويس. نزّل البار لأسفل صدرك وادفعه لفوق. | لازم حد يسندك في التمرين ده. | Secure your feet. Lower the bar to your lower chest and press up. | Always use a spotter for this one.
0054 | BW | Chest Dips | ميل بجسمك لقدام على المتوازي. انزل لحد ما كوعك يبقى 90 درجة واطلع. | متنزلش أعمق من كده لو كتفك بيوجعك. | Lean forward on the bars. Lower until your elbows reach 90 degrees, then push up. | Don't go deeper if your shoulders hurt.
## التفتيح والضغط | Fly & Push-Up
0056 | DB | Dumbbell Fly | الدامبلز فوق صدرك وكوعك متني حاجة بسيطة. افتح دراعك على الجنب وارجع كإنك بتحضن شجرة. | وزن خفيف. التفتيح مش تمرين قوة. | Hold the dumbbells over your chest with soft elbows. Open wide, then return as if hugging a tree. | Go light. A fly is not a strength lift.
0077 | BW | Push-Up | إيدك أوسع من كتفك حاجة بسيطة، وجسمك خط واحد. انزل بصدرك قرب الأرض وادفع. | وسطك ميقعش لتحت. ابدأ على ركبتك لو صعب. | Hands slightly wider than your shoulders, body in one line. Lower your chest near the floor and push. | Don't let your hips sag. Start on your knees if it's too hard.
0075 | BW | Feet-Elevated Push-Up | حط رجلك على بنش وانزل بصدرك. بيركز على أعلى الصدر. | شد بطنك عشان ضهرك ميتقوسش. | Put your feet on a bench and lower your chest. It targets the upper chest. | Brace your abs so your back doesn't arch.
# back | الضهر | Back | lats | 3.14 | .36 | 2.8
## السحب من فوق | Vertical Pull
0096 | CB | V-Bar Lat Pulldown | امسك المقبض الضيق. اسحبه لأعلى صدرك وكوعك نازل لتحت، وارجع ببطء. | ميل لورا حاجة بسيطة بس، ومتشدش بجسمك. | Hold the close-grip bar. Pull it to your upper chest, driving your elbows down, then return slowly. | Lean back only slightly, and don't yank with your body.
0093 | CB | Underhand Lat Pulldown | كف إيدك ناحيتك والمسكة على قد كتفك. اسحب لأعلى صدرك. | ابدأ السحبة من لوحي الكتف، مش من البايسبس. | Palms facing you, hands shoulder-width. Pull to your upper chest. | Start the pull from your shoulder blades, not your biceps.
0087 | BW | Pull-Up | امسك العقلة أوسع من كتفك. اسحب نفسك لحد ما دقنك تعدي البار، وانزل بتحكم. | متتمرجحش. لو صعب، استخدم أستك مقاومة أو ماكينة مساعدة. | Grip wider than your shoulders. Pull until your chin passes the bar, then lower with control. | Don't swing. Use a band or an assisted machine if needed.
0090 | BW | Neutral-Grip Chin-Up | كفوف إيدك قدام بعض. اسحب صدرك ناحية العقلة. | افرد دراعك في الآخر من غير ما تسيب كتفك خالص. | Palms facing each other. Pull your chest toward the bar. | Straighten your arms at the bottom, but keep your shoulders active.
## التجديف | Row
0025 | CB | Seated Cable Row | اقعد وضهرك مفرود. اسحب المقبض لبطنك وضم لوحي الكتف. | جسمك ثابت، متتمرجحش لقدام ولورا. | Sit tall. Pull the handle to your stomach and squeeze your shoulder blades. | Keep your torso still; don't rock back and forth.
0029 | MC | T-Bar Row | ميل من وسطك وضهرك مفرود. اسحب الوزن ناحية صدرك. | ضهرك ميتقوسش أبدًا. قلل الوزن لو حصل. | Hinge at the hips with a flat back. Pull the weight toward your chest. | Never let your back round. Drop the weight if it does.
0026 | BB | Reverse-Grip Barbell Row | كف إيدك لقدام. ميل حوالي 45 درجة واسحب البار لأسفل بطنك. | شد بطنك، وخلي البار قريب من رجلك. | Palms facing forward. Lean to about 45 degrees and pull the bar to your lower stomach. | Brace your abs and keep the bar close to your legs.
0086 | BW | Inverted Row | نام تحت بار واطي وامسكه. اسحب صدرك للبار وجسمك خط واحد. | كل ما جسمك يبقى واقف أكتر، التمرين يبقى أسهل. | Hang under a low bar. Pull your chest to it with your body in one line. | The more upright you are, the easier it gets.
## عزل اللاتس | Lat Isolation
0092 | CB | Straight-Arm Pulldown | اقف قدام الكابل ودراعك مفرود. نزّل البار لحد فخدك. | الحركة من الكتف بس، والكوع ثابت. | Stand facing a high cable with straight arms. Push the bar down to your thighs. | Move only at the shoulder; keep your elbows fixed.
0079 | DB | Dumbbell Pullover | نام على البنش والدامبل فوق صدرك. نزّله ورا راسك وارجع. | انزل لحد ما تحس بشد، من غير ما ضهرك يتقوس. | Lie on a bench with a dumbbell over your chest. Lower it behind your head, then return. | Lower to a stretch without arching your back.
# shoulders | الكتف | Shoulders | shoulders | .5 | .58 | 2.6
## ضغط الكتف | Overhead Press
0038 | DB | One-Arm Dumbbell Shoulder Press | الدامبل جنب كتفك. ادفعه لفوق لحد ما دراعك يتفرد. | شد بطنك ومتميلش على الجنب. | Hold a dumbbell at your shoulder. Press it overhead until your arm is straight. | Brace your abs and don't lean to the side.
0004 | BB | Seated Barbell Press | اقعد وضهرك مسنود. ادفع البار من أعلى صدرك لفوق راسك. | متنزلش البار ورا رقبتك. | Sit with your back supported. Press the bar from your upper chest to overhead. | Don't lower the bar behind your neck.
## الكتف الجانبي | Side Delts
0018 | DB | Lateral Raise | ارفع الدامبلز على الجنب لحد مستوى كتفك، ونزّلهم ببطء. | وزن خفيف، وارفع بالكوع مش بالإيد. | Raise the dumbbells out to shoulder height, then lower slowly. | Go light, and lead with your elbows, not your hands.
0015 | CB | Cable Upright Row | اسحب البار لفوق قريب من جسمك لحد نص صدرك. | لو كتفك بيزنق، قف أوطى أو بدّل التمرين. | Pull the bar up close to your body to mid-chest. | If your shoulder pinches, stop lower or choose another exercise.
0013 | SM | Smith Machine Upright Row | اسحب البار لفوق، والكوع أعلى من الإيد. | المسكة أوسع من كتفك بتريّح المفصل. | Pull the bar up with your elbows higher than your hands. | A grip wider than your shoulders is easier on the joint.
0014 | BB | Barbell Upright Row | البار قدام فخدك. اسحبه لفوق قريب من جسمك. | متعديش مستوى كتفك بالكوع. | Start with the bar at your thighs. Pull it up close to your body. | Don't raise your elbows above shoulder height.
## الكتف الأمامي | Front Delts
0033 | DB | Dumbbell Front Raise | ارفع الدامبل لقدام لحد مستوى كتفك ونزّل ببطء. | متستخدمش ضهرك في الرفع. | Raise the dumbbell in front of you to shoulder height, then lower slowly. | Don't use your back to lift.
0008 | CB | Cable Front Raise | اقف وضهرك للكابل. ارفع المقبض لقدام لحد مستوى كتفك. | جسمك ثابت، والنزول أبطأ من الطلوع. | Face away from a low cable. Raise the handle to shoulder height. | Stay still, and lower slower than you lift.
## الكتف الخلفي | Rear Delts
0032 | DB | Bent-Over Rear Delt Raise | ميل وراسك مسنودة على البنش. افتح دراعك على الجنب. | حس بالحركة ورا كتفك، مش في الترابيس. | Bend over with your head resting on a bench. Raise your arms out to the sides. | Feel it behind your shoulders, not in your traps.
0017 | CB | Bent-Over Cable Lateral Raise | ميل، وارفع المقبض على الجنب من تحت جسمك. | ضهرك مفرود ووزن خفيف. | Bend over and raise the handle out to the side from under your body. | Keep your back flat and the weight light.
0022 | SM | Smith Machine Rear Delt Row | ميل واسحب البار لأعلى صدرك والكوع مفتوح. | لو الكوع قفل على جنبك، الشغل بيروح للضهر. | Bend over and pull the bar to your upper chest with your elbows wide. | If your elbows tuck in, your back takes over.
## دوران الكتف | Rotator Cuff
0034 | CB | Cable Internal Rotation | الكوع 90 درجة ولازق في جنبك. اسحب المقبض ناحية بطنك. | وزن خفيف جدًا. ده تمرين حماية للمفصل. | Bend your elbow to 90 degrees and pin it to your side. Pull the handle toward your stomach. | Go very light. This one protects the joint.
# traps | الترابيس | Traps | traps | 3.14 | .6 | 2.6
## رفع الكتاف | Shrug
0005 | DB | Dumbbell Shrug | الدامبلز على جنبك. ارفع كتفك ناحية ودنك واثبت ثانية. | لفوق ولتحت بس، متلفش كتفك. | Hold dumbbells at your sides. Lift your shoulders toward your ears and pause. | Straight up and down only; don't roll your shoulders.
0009 | CB | Cable Shrug | امسك بار الكابل الواطي وارفع كتفك. | دراعك مفرود طول الحركة. | Hold a low cable bar and lift your shoulders. | Keep your arms straight throughout.
0030 | BB | Barbell Shrug | البار قدام فخدك. ارفع كتفك واثبت فوق. | متتنيش الكوع عشان تساعد. | Hold the bar at your thighs. Lift your shoulders and pause at the top. | Don't bend your elbows to help.
0041 | SM | Smith Machine Shrug | نفس الحركة والبار ماشي في مسار ثابت. | نزّل ببطء عشان تاخد شد كامل. | The same movement along a fixed path. | Lower slowly for a full stretch.
# biceps | البايسبس | Biceps | biceps | .15 | .42 | 2.6
## المرجحة | Curl
0224 | DB | Dumbbell Curl | الدامبلز على جنبك. اتني الكوع وارفع لحد كتفك. | الكوع ثابت جنب جسمك. | Start with dumbbells at your sides. Bend your elbows and lift to your shoulders. | Keep your elbows pinned to your sides.
0253 | MC | Machine Curl | ظبط الكرسي عشان كوعك يبقى على محور الماكينة. ارفع ونزّل ببطء. | افرد دراعك تحت من غير ما تخبط. | Set the seat so your elbows line up with the pivot. Lift, then lower slowly. | Straighten your arms at the bottom without slamming.
0212 | CB | Cable Curl | اقف قدام الكابل الواطي وارفع البار لصدرك. | خطوة لورا بتخلي الشد مستمر. | Face a low cable and curl the bar to your chest. | A step back keeps constant tension.
0211 | BB | Barbell Curl | المسكة على قد كتفك. ارفع البار من غير ما تميل. | لو ضهرك بيساعد، الوزن تقيل عليك. | Grip at shoulder width. Lift the bar without leaning. | If your back helps, the weight is too heavy.
## بنش الارتكاز | Preacher Curl
0236 | MC | Machine Preacher Curl | دراعك على المسند. ارفع لفوق ونزّل ببطء. | سيب انحناءة بسيطة في الكوع تحت. | Rest your arms on the pad. Curl up and lower slowly. | Leave a slight elbow bend at the bottom.
0217 | CB | Cable Preacher Curl | المسند قدام الكابل الواطي. ارفع البار ناحية كتفك. | باطك لازق في أعلى المسند. | Place the pad in front of a low cable. Curl the bar toward your shoulders. | Keep your armpits against the top of the pad.
0239 | BB | Barbell Preacher Curl | دراعك على المسند. نزّل البار ببطء وارفع. | متنزلش فجأة، الوتر بيبقى تحت ضغط عالي. | Rest your arms on the pad. Lower the bar slowly, then curl. | Never drop fast; the tendon is under high load.
## الهامر | Hammer Curl
0227 | DB | Dumbbell Hammer Curl | كفوف إيدك قدام بعض. ارفع الدامبلز لفوق. | بيشغل البايسبس والساعد مع بعض. | Palms facing each other. Lift the dumbbells. | It works your biceps and forearms together.
0216 | CB | Rope Hammer Curl | امسك الحبل من الكابل الواطي وارفعه لصدرك. | الرسغ مفرود طول الحركة. | Hold a rope on a low cable and curl to your chest. | Keep your wrists straight.
## عزل البايسبس | Isolation
0214 | DB | Incline Dumbbell Curl | اقعد على بنش مايل ودراعك نازل لورا. ارفع إيد إيد. | كتفك لورا على المسند. | Sit on an incline bench with your arms hanging. Curl one arm at a time. | Keep your shoulders back on the pad.
0220 | DB | Concentration Curl | اقعد وكوعك على فخدك من جوه. ارفع الدامبل واثبت فوق. | حركة بطيئة، ومن غير هز. | Sit with your elbow against your inner thigh. Curl and pause at the top. | Move slowly, with no swinging.
# triceps | الترايسبس | Triceps | triceps | 2.7 | .46 | 2.6
## الدفع لتحت | Pushdown
0205 | CB | Bar Pushdown | امسك البار من الكابل العالي. ادفع لتحت لحد ما دراعك يتفرد. | الكوع ثابت جنب جسمك. | Hold the bar on a high cable. Push down until your arms are straight. | Keep your elbows pinned to your sides.
0206 | CB | Rope Pushdown | امسك الحبل، وافتحه على الجنب في آخر الحركة. | اثبت ثانية تحت. | Hold the rope and spread it apart at the bottom. | Pause for a second at the bottom.
0189 | CB | Reverse-Grip Pushdown | كف إيدك لفوق وادفع لتحت. | وزن أخف من العادي. | Palms facing up, push down. | Use less weight than usual.
## فوق الراس | Overhead Extension
0198 | DB | Overhead Dumbbell Extension | امسك دامبل بإيديك الاتنين فوق راسك. نزّله ورا راسك وارفعه. | الكوع لقدام مش مفتوح على الجنب. | Hold one dumbbell overhead with both hands. Lower it behind your head, then lift. | Keep your elbows forward, not flared.
0210 | MC | Machine Triceps Extension | حط كوعك على المسند وادفع لقدام لحد ما دراعك يتفرد. | ظبط الكرسي عشان كوعك على المحور. | Rest your elbows on the pad and push until your arms are straight. | Set the seat so your elbows match the pivot.
0199 | CB | One-Arm Overhead Cable Extension | الكابل من تحت وراك. افرد دراعك لفوق. | ضهرك مفرود ومتقوسوش. | With a low cable behind you, straighten your arm overhead. | Don't arch your lower back.
0201 | BB | Overhead Barbell Extension | البار فوق راسك. نزّله ورا راسك وارفعه. | ابدأ بوزن خفيف عشان الكوع. | Start with the bar overhead. Lower it behind your head, then lift. | Start light to protect your elbows.
## سكل كراشر | Skull Crusher
0184 | DB | Lying Dumbbell Extension | نام على البنش ودراعك لفوق. اتني الكوع ونزّل الدامبلز جنب راسك. | العضد ثابت والحركة من الكوع بس. | Lie down with your arms up. Bend your elbows and lower the dumbbells beside your head. | Keep your upper arms still; move only at the elbow.
0165 | CB | Lying Cable Extension | نام على البنش والكابل ورا راسك. افرد دراعك لفوق. | رجّع الوزن بهدوء. | Lie with the cable behind your head. Straighten your arms up. | Return the weight gently.
## المتوازي والمسكة الضيقة | Dips & Close Grip
0171 | MC | Machine Dip | ادفع المقابض لتحت لحد ما دراعك يتفرد. | كتفك لتحت وضهرك لازق. | Push the handles down until your arms are straight. | Keep your shoulders down and your back on the pad.
0172 | BW | Triceps Dips | جسمك واقف على المتوازي. انزل لـ 90 درجة واطلع. | كل ما جسمك يبقى واقف، الترايسبس يشتغل أكتر. | Stay upright on the bars. Lower to 90 degrees and push up. | The more upright you stay, the more your triceps work.
0162 | BW | Bench Dips | إيدك على البنش وراك. انزل بجسمك واطلع. | متعملهوش لو عندك مشكلة في الكتف. | Hands on a bench behind you. Lower your body and push up. | Skip it if you have shoulder problems.
0195 | SM | Close-Grip Smith Press | المسكة على قد كتفك. نزّل البار لأسفل صدرك وادفع. | المسكة الضيقة زيادة بتتعب الرسغ. | Grip at shoulder width. Lower to your lower chest and press. | Too narrow a grip strains your wrists.
0049 | BB | Close-Grip Bench Press | زي البنش العادي، بس المسكة على قد كتفك. | الكوع قريب من جسمك. | Like a bench press, with a shoulder-width grip. | Keep your elbows close to your body.
## الركلة الخلفية | Kickback
0204 | DB | Dumbbell Kickback | ميل على البنش والعضد في مستوى جسمك. افرد دراعك لورا. | وزن خفيف واثبت في الآخر. | Lean on a bench with your upper arm level with your body. Straighten your arm back. | Go light and pause at the end.
# forearms | الساعد | Forearms | forearms | .1 | .1 | 2.6
## المسكة المقلوبة | Reverse Curl
0257 | DB | Reverse Dumbbell Curl | كف إيدك لتحت. ارفع الدامبلز لحد كتفك. | الرسغ مفرود ومتتنيهوش. | Palms facing down. Lift the dumbbells to your shoulders. | Keep your wrists straight.
0251 | DB | Zottman Curl | ارفع وكف إيدك لفوق، ولفها لتحت وانزل ببطء. | النزول أهم جزء في التمرين. | Lift with palms up, rotate them down, then lower slowly. | The lowering part matters most.
# abs | البطن | Abs | abs obliques | 0 | .2 | 2.6
## الكرانش | Crunch
0291 | BW | Crunch | رجلك مرفوعة على بنش. ارفع كتفك من الأرض وانزل ببطء. | متشدش رقبتك بإيدك. | Rest your legs on a bench. Lift your shoulders off the floor and lower slowly. | Don't pull on your neck.
0288 | CB | Cable Crunch | انزل على ركبتك قدام الكابل العالي. لف ضهرك لتحت ناحية فخدك. | الحركة من بطنك، ووسطك ثابت. | Kneel at a high cable. Curl your torso down toward your thighs. | Move from your abs and keep your hips still.
0292 | BW | Decline Crunch | ثبّت رجلك على البنش المايل. ارفع أعلى جسمك واثبت. | طلّع النفس وإنت طالع. | Lock your feet on a decline bench. Lift your upper body and pause. | Breathe out on the way up.
## رفع الرجل | Leg Raise
0287 | BW | Bent-Knee Hip Raise | نام على ضهرك. ارفع مقعدتك من الأرض وركبتك متنية. | نزّل بتحكم، من غير ما ترمي رجلك. | Lie on your back. Lift your hips off the floor with bent knees. | Lower with control; don't drop your legs.
0021 | BW | Flat Leg Raise | رجلك مفرودة. ارفعها لفوق ونزّلها ببطء. | لو ضهرك بيتقوس، اتني ركبتك. | Keep your legs straight. Lift them and lower slowly. | If your lower back arches, bend your knees.
## الجوانب | Obliques
0294 | DB | Dumbbell Side Bend | دامبل في إيد واحدة. ميل على الجنب وارجع. | ميل على الجنب بس، مش لقدام. | Hold one dumbbell. Bend to the side and return. | Bend sideways only, not forward.
0289 | BW | Cross-Body Crunch | قرّب كتفك من الركبة العكسية. | لف من جذعك مش من رقبتك. | Bring your shoulder toward the opposite knee. | Rotate from your torso, not your neck.
0113 | BW | Side Plank | اسند على ساعدك وارفع وسطك. جسمك خط واحد. | ابدأ بـ 20 ثانية وزوّد. | Support yourself on your forearm and lift your hips. Keep one straight line. | Start with 20 seconds and build up.
0284 | BW | Bicycle Crunch | الكوع للركبة العكسية بالتبديل. | ببطء. السرعة بتضيع التمرين. | Alternate elbow to opposite knee. | Go slowly; speed wastes the exercise.
## الرول أوت | Rollout
0286 | BB | Kneeling Barbell Rollout | على ركبتك. زق البار لقدام وارجع ببطنك. | روح لحد ما تقدر تثبت ضهرك بس. | On your knees, roll the bar forward and pull back with your abs. | Go only as far as you can keep your back flat.
# lower | أسفل الضهر | Lower Back | lower | 3.14 | .22 | 2.6
## الديدليفت | Deadlift
0099 | BB | Barbell Deadlift | البار لازق في رجلك. ضهرك مفرود، ادفع الأرض برجلك واقف. | ضهرك ميتقوسش. خلي الكابتن يشوف أداءك قبل ما تزود وزن. | Bar against your shins, back flat. Push the floor away and stand up. | Never round your back. Have your coach check your form before adding weight.
0107 | DB | Dumbbell Deadlift | الدامبلز قدام رجلك. انزل بوسطك لورا واطلع. | الدامبلز قريبة من رجلك طول الحركة. | Dumbbells in front of your legs. Push your hips back, then stand. | Keep the dumbbells close to your legs.
0100 | SM | Smith Machine Deadlift | نفس الحركة والبار في مسار ثابت. | قرّب رجلك من البار. | The same movement on a fixed path. | Stand close to the bar.
## فرد الضهر | Back Extension
0103 | BW | Hyperextension | ثبّت رجلك في البنش. انزل لقدام واطلع لحد ما جسمك يبقى خط واحد. | متعديش الخط المستقيم لورا. | Lock your feet on the bench. Lower forward, then rise to a straight line. | Don't lean back past straight.
0105 | BW | Superman | نام على بطنك. ارفع دراعك ورجلك مع بعض واثبت. | حركة صغيرة وهادية. | Lie on your stomach. Lift your arms and legs together and hold. | Keep it small and calm.
# glutes | المؤخرة | Glutes | glutes | 2.7 | -.02 | 2.6
## رفع الحوض | Hip Lift
0109 | BW | Glute Bridge | نام على ضهرك وركبتك متنية. ارفع وسطك واعصر فوق. | ادفع من الكعب، ومتقوسش ضهرك. | Lie down with your knees bent. Lift your hips and squeeze at the top. | Push through your heels and don't arch your back.
0112 | CB | Cable Kickback | الكابل في رجلك. ارجع برجلك لورا واثبت. | جسمك ثابت، والحركة من وسطك. | Attach the cable to your ankle. Kick back and pause. | Stay still and move from the hip.
0156 | MC | Hip Abduction Machine | افتح رجلك على الجنب ضد المقاومة، وارجع ببطء. | متسيبش الوزن يخبط. | Push your legs apart against the pads, then return slowly. | Don't let the weight slam.
# quads | الفخذ الأمامي | Quads | quads | .15 | -.2 | 2.8
## السكوات | Squat
0130 | DB | Dumbbell Squat | الدامبلز على جنبك. انزل كإنك بتقعد على كرسي واطلع. | الركبة في اتجاه صوابع رجلك. | Dumbbells at your sides. Sit down as if into a chair, then stand. | Keep your knees in line with your toes.
0123 | MC | Hack Squat Machine | ضهرك على المسند. انزل لـ 90 درجة وادفع. | متقفلش ركبتك فوق. | Back on the pad. Lower to 90 degrees and push. | Don't lock your knees at the top.
0122 | BB | Barbell Back Squat | البار على أعلى ضهرك. انزل وصدرك مرفوع واطلع. | ظبط مسامير الأمان، والكعب على الأرض. | Bar on your upper back. Lower with your chest up, then stand. | Set the safety bars and keep your heels down.
0138 | BB | Front Squat | البار على كتفك من قدام والكوع عالي. انزل واطلع. | لو الكوع نزل، البار هيقع لقدام. | Bar on the front of your shoulders, elbows high. Lower and stand. | If your elbows drop, the bar rolls forward.
0124 | SM | Smith Machine Squat | قدمك لقدام خطوة صغيرة. انزل واطلع. | لف البار في الخطاف كويس بعد آخر عدة. | Place your feet slightly forward. Lower and stand. | Hook the bar securely after your last rep.
## ماكينات الرجل | Leg Machines
0127 | MC | Leg Press | رجلك على قد كتفك. نزّل الوزن لـ 90 درجة وادفع. | مقعدتك متترفعش من الكرسي، ومتقفلش ركبتك. | Feet shoulder-width. Lower to 90 degrees and push. | Keep your hips on the seat and don't lock your knees.
0142 | MC | Leg Extension | افرد ركبتك لقدام واثبت، وانزل ببطء. | وزن متوسط لو ركبتك بتوجعك. | Straighten your knees, pause, and lower slowly. | Keep it moderate if your knees are sensitive.
## اللانجز | Lunge
0115 | DB | Dumbbell Lunge | خطوة كبيرة لقدام. انزل لحد ما الركبتين 90 درجة. | جسمك واقف والخطوة كبيرة. | Take a long step forward. Lower until both knees reach 90 degrees. | Stay upright and step long.
0121 | DB | Walking Lunge | لانج وإنت ماشي، رجل ورا رجل. | ثبّت نفسك قبل كل خطوة. | Lunge as you walk, one leg after the other. | Find your balance before each step.
0114 | BB | Barbell Lunge | البار على ضهرك وخطوة لقدام. | اتقن الدامبل الأول. | Bar on your back, step forward. | Master the dumbbell version first.
## الصعود على البنش | Step-Up
0137 | DB | Dumbbell Step-Up | اطلع على البنش برجل واحدة وانزل بهدوء. | ادفع من الرجل اللي فوق، مش اللي تحت. | Step onto the bench with one leg and lower gently. | Push with the top leg, not the bottom one.
0134 | BB | Barbell Step-Up | البار على ضهرك واطلع على بنش ثابت. | اختار ارتفاع يخلي ركبتك 90 درجة. | Bar on your back, step onto a stable bench. | Choose a height that puts your knee at 90 degrees.
# hams | الفخذ الخلفي | Hamstrings | hams | 3.14 | -.2 | 2.7
## ثني الرجل | Leg Curl
0117 | MC | Lying Leg Curl | نام على بطنك. اتني ركبتك وقرّب الكعب من مقعدتك. | وسطك لازق في البنش. | Lie face down. Bend your knees and bring your heels toward you. | Keep your hips on the bench.
0119 | MC | Seated Leg Curl | اقعد واسحب رجلك لتحت ولورا. | نزّل ببطء للآخر. | Sit and pull your legs down and back. | Return slowly through the full range.
0120 | MC | Standing Leg Curl | رجل واحدة كل مرة. اتني ركبتك لورا. | الفخد ثابت. | One leg at a time. Bend your knee back. | Keep your thigh still.
## الرومانيان | Hip Hinge
0118 | BB | Romanian Deadlift | ركبتك متنية حاجة بسيطة. زق وسطك لورا والبار قريب من رجلك. | قف لما تحس بشد ورا فخدك، مش لازم توصل للأرض. | Soften your knees. Push your hips back with the bar close to your legs. | Stop when you feel a stretch behind your thighs; you don't need to reach the floor.
0101 | BB | Good Morning | البار على ضهرك. ميل من وسطك وضهرك مفرود وارجع. | وزن خفيف جدًا في الأول. | Bar on your back. Hinge at the hips with a flat back, then return. | Start very light.
# adductors | الفخذ الداخلي | Inner Thigh | adductors | .1 | -.18 | 2.6
## ضم الرجل | Adduction
0157 | MC | Hip Adduction Machine | ضم رجلك على بعض وارجع ببطء. | متفتحش أوسع من المريح ليك. | Squeeze your legs together, then return slowly. | Don't open wider than is comfortable.
0135 | CB | Cable Hip Adduction | الكابل في رجلك القريبة. اسحبها قدام التانية. | امسك في حاجة ثابتة. | Attach the cable to your near leg. Pull it across the other. | Hold on to something stable.
# calves | السمانة | Calves | calves | 3.0 | -.6 | 2.6
## وانت واقف | Standing
0282 | MC | Standing Calf Raise Machine | اطلع على صوابعك واثبت، وانزل بالكعب تحت الحافة. | مدى كامل أهم من الوزن. | Rise onto your toes and pause, then lower your heels below the edge. | Full range matters more than weight.
0281 | BB | Barbell Calf Raise | البار على ضهرك واطلع على صوابعك. | حركة بطيئة عشان توازنك. | Bar on your back, rise onto your toes. | Go slowly to keep your balance.
0275 | BW | Donkey Calf Raise | ميل لقدام واسند، واطلع على صوابعك. | ركبتك مفرودة. | Lean forward on a support and rise onto your toes. | Keep your knees straight.
## وانت قاعد | Seated
0279 | MC | Seated Calf Raise Machine | المسند فوق ركبتك. ارفع كعبك ونزّله. | اثبت ثانية فوق. | Pad on your knees. Lift your heels and lower them. | Pause for a second at the top.
0276 | DB | Seated Dumbbell Calf Raise | الدامبل على ركبتك وارفع كعبك. | حط فوطة تحت الدامبل. | Rest a dumbbell on your knee and lift your heel. | Put a towel under the dumbbell.
0273 | MC | Leg Press Calf Raise | صوابعك على حافة اللوح. زق بصوابعك بس. | سيب ركبتك متنية سنة، وأمان الماكينة مقفول. | Toes on the edge of the plate. Push with your toes only. | Keep your knees soft and the safety latch on.
`.trim().split('\n').reduce((all, line) => {
  const c = line.replace(/^#+ /, '').split(' | ').map(x => x.trim());
  if (line.startsWith('# ')) all.push({ k: c[0], ar: c[1], en: c[2], glow: c[3].split(' '), yaw: +c[4], y: +c[5], dist: +c[6], g: [] });
  else if (line.startsWith('## ')) all.at(-1).g.push({ ar: c[0], en: c[1], v: [] });
  else all.at(-1).g.at(-1).v.push({ id: c[0], tool: c[1], name: c[2], how: { ar: c[3], en: c[5] }, watch: { ar: c[4], en: c[6] } });
  return all;
}, []);
const TOOLS = { DB: ['دامبل', 'Dumbbell'], MC: ['ماكينة', 'Machine'], CB: ['كابل', 'Cable'], BB: ['بار', 'Barbell'], SM: ['سميث', 'Smith'], BW: ['وزن الجسم', 'Bodyweight'] };
