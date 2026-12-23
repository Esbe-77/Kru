/* What the padholder can call. {L} = lead side, {R} = rear side; they become left/right for your stance.
   MOVES: [what is called, ms to do it, what it means] */
const MOVES={
j:['jab',330,'Lead hand, straight'],c:['cross',350,'Rear hand, straight'],h:['hook',370,'Lead hook to the head'],b:['body hook',390,'Lead hook to the ribs. Bend the knees'],u:['uppercut',370,'Lead uppercut'],U:['{R} uppercut',380,'Rear uppercut'],r:['overhand',420,'Rear hand, looping over the top'],
e:['{L} elbow',400,'Lead elbow, across'],E:['{R} elbow',420,'Rear elbow, across'],V:['up elbow',430,'Rear elbow, straight up the middle'],S:['spinning elbow',950,'Step across, look, then turn. Rear elbow lands'],
K:['{R} kick',780,'Rear kick to the body, with the shin'],k:['{L} kick',850,'Switch your feet, lead kick to the body'],L:['low kick',680,'Rear kick to the thigh'],l:['inside kick',560,'Lead kick to the inside of the thigh'],H:['high kick',850,'Rear kick to the head'],
t:['teep',650,'Lead push kick'],T:['{R} teep',720,'Rear push kick'],N:['{R} knee',620,'Rear knee, straight in'],n:['{L} knee',680,'Switch your feet, lead knee'],g:['clinch',800,'Both hands behind the bag, elbows in'],
C:['check {L}',500,'Lift the {L} shin, toes up'],X:['check {R}',520,'Lift the {R} shin, toes up'],G:['cover',450,'Both gloves to your forehead, elbows in'],F:['long guard',500,'Lead palm on the bag, chin behind the shoulder'],B:['lean back',520,'Weight on the back leg, hands up'],P:['parry',400,'Rear hand taps a jab aside'],s:['slip',380,'Head just off the centre line, knees soft'],
v:['pivot {L}',700,'Step the lead foot out and swing round to the {L}'],a:['angle {R}',640,'Step off to the {R}, still facing the bag'],R:['step out',520,'Back foot first, out of range'],i:['step in',420,'Front foot first, into range']
};
/* TOPICS. d = phrases that grow, by level (small,bigger,biggest). s = quick singles. a = what you answer with after defending. burn = last ten seconds. */
const TOPICS={
boxing:{n:'Boxing',d:[['jc jch jchc','jj jjc','jc jcb','j jc jcjc','ch jch','jj jjch'],['jch jchc jchch','jcb jcbh','jU jUh','cu cuc','jbc jbch','jch jchb','jr jhr'],['jcu jcuc jcuch','jcbh jcbhc','jchUh','jch jchch jchchc','bh bhc jbhc','uch uchb','jjch jjchbh']],s:['jjc jjj ccc','hch jbh','chc uUh'],a:['c jc ch','ch hc jch','chc Uh hch'],g:['G C','GPs','GPsGs'],burn:['Straight punches','one two',450]},
kicks:{n:'Kicks',d:[['K jK jcK','L cL jcL','K cK','jL jcL'],['k ck jck','ch chK jchK','l lc lcL','hL chL jchL','LK jcLK'],['kK ckK','jcl jclK','chH jchH','LL cLL chLL','lK lcK','Lk hLk']],s:['KK LL KLK','kK LLK lL','kKk LLH KKK'],a:['K L cK','k cK chL','kK chL cH'],g:['CB','CXBG','CXBF'],burn:['{R} kicks','kick',750]},
teeps:{n:'Teeps',d:[['t tc','t tK','jt jct','tj tjc tjcK'],['T jT jcT','tT tTc','tcL','cht chtK','t tch tchL'],['tt ttK','jT jTk','tTK','chT jchT','tk tkc','tc tcht']],s:['tt ttt tKt','tT tTt TT','tTt TtT ttT'],a:['t tc','T tK tc','Tc tTc tk'],g:['CB','CBGX','XBFG'],burn:['Teeps','push',850]},
elbows:{n:'Elbows',d:[['e je jce','E eE','hE jhE','je jeE'],['ce ceE','hE chE','eE eEe jceE','jhE jhEe','V eV ceV'],['hEe chEe','eV eVe jceVe','jcS ceS','EhE eEhE','GeE GeEV','chE chEV']],s:['eE ee','eEe EeE','eEV eEeE'],a:['e E','eE cE','eEe Ee VeE'],g:['G','GPF','GPFs'],burn:['Elbows','elbow',480]},
knees:{n:'Knees and clinch',d:[['N jN jcN','cN','N NN','gN gNN'],['n jcn','hN chN','gN gNn gNnN','cn cnN','eN jceN'],['gNnN gNnNE','jchN jchNe','nN cnNE','ceN ceNn','gNN gNNER']],s:['NN NNN','nN NnN','NnNn NNn'],a:['N cN','n hN','nN eN EnN'],g:['GC','GFC','FGX'],burn:['Knees','knee',500]},
defence:{n:'Defence',more:1,d:[['jc jcK','jcG jcGc','cL cLC','KC KCc'],['jchG jchGh','jcP jcPc','chL chLC','cKX cKXk','jcB jcBK'],['jchs jchsc','chLC chLCK','jcGch jcGchL','kX kXk','jcPch jcPchB']],s:['CC GG CG','CX PG BG','CXC GsP XGC'],a:['c K jc','ch cK k','chL kK Eh'],g:['CGB','CXGBP','CXGBPFs'],burn:['{R} kicks','kick',750]},
footwork:{n:'Footwork',feet:1,d:[['jcR jcRj','ij ijc ijcR','jc jcvh','KR jKR'],['jc jcvK','jca jcac','ch chvL','itc itcR','jchR jchRt'],['jchvK','jcvhK','chLa chLac','ijchR ijchRt','ch chvK']],s:['jRj ijR','jvj jaj','jvc jac ivj'],a:['jcR cR','cvh ca','chvK kR'],g:['CB','CXBG','CXBs'],burn:['Straight punches','one two',450]}
};
/* footwork between exchanges: [level, call, ms] */
const MOVE=[[1,'Circle {L}',2500],[1,'Circle {R}',2500],[1,'Step out',1400],[1,'Step out. Step in',1600],[2,'Angle {R}',1400],[2,'Step out. Angle {R}',1700],[3,'Step in. Step out',1600],[3,'Angle {R}. Step in',1700]];
const CUES=['Hands up','Breathe','Stay light','Chin down','Shoulders loose'];
if(typeof module!=='undefined')module.exports={MOVES,TOPICS,MOVE,CUES};
