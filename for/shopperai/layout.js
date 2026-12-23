/* Where everything stands. Hero and end: [picture, x, y, width, turn] in units, x from the middle, y up from the bottom edge, listed back to front.
   The wide canvas is 1440 by 820 units, the tall one 390 by 844. Shelf: [picture, how many, height as a share of the row, full | low | empty]. */
const L={
 hero:{wide:[
  ['asparagus',-664,262,150,-5],['pineapple',-486,214,212,-7],['pasta',-384,232,84,5],['boule',-592,160,330],['lettuce',-186,176,340],['tea',62,178,132],['oil',697,150,104],['milk',222,146,150],['coffee',306,170,116],['oats',400,156,140],['jam',508,176,150],['juice',616,60,128],
  ['bowl',104,112,290],['watermelon',560,112,320,-9],['artichoke',-440,96,232,-4],['cheese',-74,100,240],['pepper',-268,66,212,4],['broccoli',-640,40,330,-4],['banana',412,54,310],
  ['peach',-110,24,210],['lemon',118,8,272,-6],['eggs',668,20,280],['aubergine',-452,0,310,-4],['grapes',322,-26,300,6],['radish',-640,-76,270,8],['pear',532,-48,158],['strawberry',-236,-40,170],['tomato',-398,-106,220],['avocadohalf',-60,-96,150,8],['zorange',436,-112,172,10],['blueberries',62,-76,180],['cherries',214,-102,160],['croissant',704,-86,230],
   /* past the edges of a 1440 screen: only drawn on a wider one */
   ['juice#2',-812,200,128],['mango',-822,60,170,-6],['corn',-850,-50,190,14],['pineapple#2',842,170,190,8],['cheese#2',846,40,220,6],['onion',842,-70,150]],
  tall:[['oats',236,330,110],['juice',-236,300,90],['watermelon',262,110,180,-9],['eggs',-262,120,170],['mango',250,-30,110],['peach#2',-250,-20,110],['pineapple',-118,346,106,-7],['asparagus',-28,336,72],['milk',66,316,80],['boule',152,292,166],['lettuce',-22,262,170],['artichoke',-140,240,120,-6],['cheese',92,214,140],['pepper',-60,174,124,6],['banana',148,150,176],['broccoli',-168,136,132,-8],
   ['peach',18,130,100],['aubergine',-98,104,166,-7],['lemon',74,80,150,-6],['tomato',-34,40,120],['strawberry',-124,46,72],['grapes',150,-8,164,6],['zorange',42,-46,96,8],['radish',-138,-40,150],['cherries',112,-52,84],['blueberries',-40,-36,110],
   /* below the edge: seen when Safari's toolbar slides away */
   ['pear',-172,-136,96,-10],['mushroom',-86,-94,92,6],['corn',22,-134,120,-14],['garlic',98,-88,74,8],['lettuce#2',182,-142,150]]},
 end:{wide:[
  ['pineapple',-590,560,250,-24],['baguette',-250,720,430,-6],['lettuce',610,560,340],['bowl',270,650,330],['cheese',-15,712,230],['pear',455,700,160,14],['milk',-705,330,200,-10],['boule',-420,640,280],['carrots',650,404,330,16],['radish',-560,392,150,30],
  ['banana',-655,150,300],['pretzel',712,262,220,12],['corn',560,300,200,-18],['eggs',650,70,300],['artichoke',-500,30,250,-14],['mushroom',-330,140,150,8],['fishtin',-352,40,190,-8],['pepper',-250,-60,220,6],['fish',120,-20,330,-4],['watermelon',420,-30,320,-8],['donut',528,130,120,-8],['garlic',-120,-20,150,6],['grapes',-60,-110,300,4],['tomato',240,-96,210],['zorange',-690,-60,190,-10],['strawberry',-420,-66,170],['lemon',352,-104,220,10],['cherries',560,-70,160],['peach',720,-70,210],
   ['juice',-850,420,140,-14],['broccoli',-870,20,260,-8],['mango',-850,640,170,-10],['coffee',862,470,130,12],['oats',880,190,150,8],['tomatoes',850,-20,130,-8]],
  tall:[['cheese',-262,620,150],['boule',270,640,180],['juice',-262,250,90,-8],['oats',262,300,110,8],['mango',-262,20,130],['peach',264,-10,120],['pineapple',-148,642,146,-24],['bowl',10,742,176],['lettuce',138,664,190],['carrots',-176,560,120,24],['pear',184,566,84,14],['milk',-196,412,84,-10],['corn',188,470,90,-18],['pretzel',192,356,96,12],
   ['banana',-160,112,176],['eggs',156,84,160],['artichoke',-76,72,128,-8],['pepper',32,64,116,6],['donut',84,150,60,-8],['mushroom',-30,170,66,6],['tomato',-150,-20,130],['watermelon',110,-14,190,-8],['grapes',-20,-54,180,4],['lemon',172,-52,110,10],
   ['radish',-140,-124,130,6],['croissant',-22,-122,120,-8],['orange',82,-94,78],['strawberry',164,-112,72]]},
 shelf:{wide:[
  [['milk',4,1],['juice',4,.94],['tea',3,.80],['coffee',3,.84,'low'],['oil',4,1.04],['oats',3,.98],['honey',3,.70],['pasta',3,1],['jam',3,.72],['boule',2,.72],['cheese',2,.70],['yoghurt',4,.74],['eggs',2,.76],['rice',3,.9]],
  [['orange',3,.68],['pepper',3,.78],['pineapple',2,1.12],['peach',3,.72],['banana',2,.80],['broccoli',2,.86],['lemon',3,.76,'empty'],['artichoke',3,.86],['grapes',2,.60],['apple',4,.68],['watermelon',2,.60],['mango',2,.62],['avocadohalf',3,.74],['aubergine',2,.56]]],
  tall:[
  [['coffee',2,.84,'low'],['oil',3,1.02],['oats',2,.98],['honey',2,.70],['milk',2,1],['tea',2,.88],['eggs',1,.76]],
  [['pepper',2,.74],['pineapple',1,1.1],['tomato',2,.64],['lemon',2,.64,'empty'],['artichoke',2,.80],['banana',1,.74],['peach',2,.68]]]},
 rows:{wide:[[446,232],[766,232]],tall:[[478,190],[776,190]]},start:[-60,-34],pack:{milk:.86,oats:.84,tea:.86,coffee:.86,banana:.72,grapes:.80,pineapple:.78,oil:.92,pasta:.86,lemon:.97,yoghurt:.94},
 big:{wide:[-310,-150,900,-8],tall:[0,0,470,-6],low:[-300,-250,800,-8]}, crest:64,   // the shelf keeps the order of the back wall in store.js, so walking up to it is one move. crest: how much of the lemon rises above the phone on a small screen
 zeros:['zorange','zlemon','zwatermelon','zkiwi','ztomato','zlime','zpomegranate'],
 on:[['boule',280],['milk',130],['pepper',180],['carrots',290],['artichoke',200],['eggs',230],['honey',130],['oats',160]]};
