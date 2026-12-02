import ingredients from './dishIngredients.json' with {type:'json'};
import {calculateDish} from './dishNutrition.js';
import {afcdLicense,afcdSource,applyIngredientEstimate,fillIngredientGaps,fridaSource,mextSource,noodlesDSource,stockB5Source} from './dishIngredientEstimates.js';
import {genericNutritionInfo} from './genericNutrition.js';
import {NUTRIENT_FIELDS} from './nutrients.js';
import {favoriteSeleniumInfo} from './favoriteFoods.js';

const RETENTION_URL='https://www.ars.usda.gov/ARSUserFiles/80400530/pdf/retn06.pdf';
const PIZZA_URL='https://www.monsieur-cuisine.com/pl/recipe/pizza-wloska';
const BUNGA_MENU={name:'Pizza Bunga – skład z menu',url:'https://www.pizzabungabunga.pl/menu'};
const BUNGA_SIZES={name:'Pizza Bunga – rozmiary 24 i 32 cm',url:'https://wolt.com/pl/pol/wroclaw/restaurant/pizza-bunga-rdmiecie'};
const NUTELLA_URL='https://www.nutella.com/pl/pl/produkty/krem/nutella';
const TOMATO_SOUP_URL='https://www.monsieur-cuisine.com/pl/recipe/zupa-pomidorowa-z-makaronem-5';
const CHEESECAKE_URL='https://aniagotuje.pl/przepis/sernik-krolewski';
const PILOS_QUARK_URL='https://www.fitatu.com/catalog/pl/twarog-sernikowy-nie-wymaga-mielenia-6-tluszczu--115390620';
const KARPATKA_URL='https://www.winiary.pl/przepisy/karpatka/';
// USDA Retention Factors release 6: 0305 flour/meal sauteed, 0103 eggs fried,
// 0001 cheese baked. Only listed vitamin corrections are applied; this remains
// an estimate, not an analysis of the user's cooking method.
const FLOUR_FRIED={vitaminC:0.8,b1:0.75,b2:0.9,b3:0.9,b6:0.9,folate:0.65,b12:1,vitaminA:0.85};
const EGG_FRIED={vitaminC:0.8,b1:0.85,b2:0.95,b3:0.95,b6:0.95,folate:0.75,b12:0.85,vitaminA:1};
const CHEESE_BAKED={vitaminC:0.65,b1:0.75,b2:1,b3:1,b6:0.75,folate:0.8,b12:0.55,vitaminA:1};
// USDA 0302 (flour, boiled) and 3780 (other vegetables, fried).
const FLOUR_BOILED={vitaminC:.8,b1:.8,b2:.9,b3:.9,b6:.9,folate:.7};
const ONION_SAUTEED={vitaminC:.85,b1:.85,b2:.95,b3:.9,b6:.9,folate:.7,vitaminA:.85};
const generic=key=>applyIngredientEstimate({...ingredients[key].nutrients,partialNutrients:ingredients[key].partialNutrients},key);
const source=key=>({name:`USDA: ${ingredients[key].description}`,url:ingredients[key].url});
const part=(food,quantity,retention)=>({food,quantity,retention});
const excludingFiber=food=>({...food,carbs:food.carbs-food.fiber});
const zero=Object.fromEntries(NUTRIENT_FIELDS.map(key=>[key,0]));
const make=(id,name,rows,yieldGrams,extra)=>({
  id:`dish:${id}`,name,brand:'Domowa kuchnia',source:'Domowy szacunek',unit:'g',basisQuantity:100,
  image:`/foods/dish-${id}.webp`,...calculateDish(rows,yieldGrams),...extra,
});
const bungaPortions=(small,large)=>[
  {label:`½ S · 24 cm (ok. ${small/2} g)`,quantity:small/2},
  {label:`Cała S · 24 cm (ok. ${small} g)`,quantity:small},
  {label:`½ L · 32 cm (ok. ${large/2} g)`,quantity:large/2},
  {label:`Cała L · 32 cm (ok. ${large} g)`,quantity:large},
];

export function createHomemadeFoods(baseFoods,favoriteFoods) {
  const base=id=>{
    const key=`base:${id}`;
    return applyIngredientEstimate(baseFoods.find(f=>f.id===key),key);
  };
  const favorite=id=>favoriteFoods.find(f=>f.id===`favorite:${id}`);
  const seleniumSource=id=>{
    const {variant,url}=favoriteSeleniumInfo(favorite(id));
    return {name:`Selen: ${variant}`,url};
  };
  const milk=fillIngredientGaps(favorite('laciate-milk-32'),generic('milkWhole'),1.03);
  const crepes=calculateDish([
    part(milk,350),                        // Values per 100 ml after the density conversion.
    part(base('egg'),100,EGG_FRIED),      // 2 eggs, 50 g edible portion each.
    part(generic('flour'),300,FLOUR_FRIED),
    part(base('olive'),4*0.91),           // ml -> g; assumed olive oil density.
  ],650);
  const nutella=fillIngredientGaps(
    {kcal:539,protein:6.3,carbs:57.5,fat:30.9,sugars:56.3,saturatedFat:10.6,salt:0.107},
    generic('hazelnutSpread'),
  );
  const crepeNotes='Ciasto na całą partię: 350 ml mleka Łaciate 3,2%, 2 jajka (100 g bez skorupek), około 300 g mąki pszennej i 4 ml oliwy (około 3,64 g). Założono 650 g usmażonych placków, bez dodatkowego tłuszczu, cukru ani soli. Zważ porcję razem z nadzieniem.';
  const milkNotes='Brakujące dane mleka oszacowano z mleka pełnego przy gęstości 1,03 g/ml i z tabel biotyny DTU Frida.';
  const vitaminsNote='Dla wybranych witamin zastosowano współczynniki retencji USDA.';
  const stockNotes='Biotynę bulionu oszacowano z piersi kurczaka, a B3 i B5 z wywarów porównawczych, przeliczając po zawartości białka.';
  const stockSources=[
    source('stock'),stockB5Source,afcdSource('F008936','wywar porównawczy do B3'),
    afcdSource('F002590','pierś kurczaka do oszacowania biotyny wywaru'),afcdLicense,
  ];
  const milkSource=source('milkWhole');
  const retentionSource={name:'Retencja witamin USDA',url:RETENTION_URL};
  const pepperSource=mextSource('17_17063_7','biotyna czarnego pieprzu');
  const garlicPowderSource=mextSource('17_17075_8','biotyna suszonego czosnku');
  const starchSource=mextSource('2_02035_6','biotyna skrobi kukurydzianej');
  const chickenBiotinSource=afcdSource('F002590','biotyna pieczonej piersi kurczaka');
  const pilosQuark=fillIngredientGaps(
    {kcal:108,protein:9,carbs:4.5,fat:6,saturatedFat:4,sugars:3.5,fiber:0},
    genericNutritionInfo(base('tw')).nutrients,
  );
  const butter=fillIngredientGaps(favorite('laciate-butter'),base('butter'));
  const pizzaFlour=fillIngredientGaps(favorite('basia-pizza-flour'),generic('flour'));
  const pizzaSauce=fillIngredientGaps(favorite('mutti-pizza-sauce'),generic('tomatoPuree'));
  const bungaBase=[
    part(excludingFiber(generic('flour')),250),part(zero,155),part(base('oil'),10),
    part(generic('sugar'),5),part({...zero,salt:100},5),part(excludingFiber(generic('yeast')),6),
    part({...excludingFiber(generic('tomatoPuree')),salt:.65},75),part(generic('mozzarella'),125,CHEESE_BAKED),
  ];
  const bungaNotes='Pizza Bunga. Wariant na tradycyjnym puszystym cieście. Dla pizzy L (32 cm) założono 250 g mąki pszennej, 155 g wody, 10 g oleju rzepakowego, po 5 g cukru i soli, 6 g świeżych drożdży, 75 g sosu pomidorowego i 125 g mozzarelli.';
  const bungaSources=[BUNGA_MENU,BUNGA_SIZES,source('flour'),source('yeast'),source('tomatoPuree'),source('mozzarella'),fridaSource,retentionSource];
  const whiteSausage=fillIngredientGaps(
    {kcal:262,protein:11,carbs:2.7,fat:23,saturatedFat:9,sugars:.25,salt:1.8,fiber:0},
    generic('porkBratwurst'),
  );
  const shortGrainRice=fillIngredientGaps(generic('shortGrainRiceCooked'),base('ricec'));
  return [
    make('korean-chicken-soup-rice','Zupa koreańska z kurczakiem i ryżem',[
      part(excludingFiber(generic('stock')),128.3),part(generic('chickenRoasted'),65),
      part(excludingFiber(generic('redPepperCooked')),20),
      part(excludingFiber(base('onion')),10,ONION_SAUTEED),
      part(base('oil'),3),part(excludingFiber(generic('paprika')),2),
      part(excludingFiber(shortGrainRice),100),
    ],328.3,{
      aliases:['zupa koreańska','koreańska zupa z kurczakiem','zupa z kurczakiem i ryżem','ryż koreański'],
      defaultQuantity:328.3,
      servingSizes:[{label:'Cała porcja — 328,3 g',quantity:328.3},{label:'Pół porcji — 164,15 g',quantity:164.15}],
      estimateNotes:'Z odczytu wagi przyjęto 228,3 g zupy przy wytarowanej misce. Ryż oszacowano jako 100 g ugotowanego białego ryżu krótkoziarnistego. Na zupę przyjęto 128,3 g bulionu drobiowego, 65 g gotowej piersi kurczaka, 20 g gotowanej czerwonej papryki, 10 g cebuli, 3 g oleju rzepakowego i 2 g mielonej papryki jako przybliżenie przyprawy. Brakujące dane ryżu uzupełniono danymi ugotowanego białego ryżu długoziarnistego. Węglowodany podano bez błonnika. Wartości zależą od rzeczywistych proporcji, przypraw i zasolenia bulionu. Zważ zupę razem z ryżem. Przeliczenie na inną gramaturę zakłada te same proporcje.',
      recipeSources:[
        ...stockSources,source('chickenRoasted'),source('redPepperCooked'),source('paprika'),
        source('shortGrainRiceCooked'),
        {name:'USDA – ryż biały długoziarnisty, ugotowany bez soli',url:genericNutritionInfo(base('ricec')).url},
        {name:'USDA – cebula surowa',url:'https://fdc.nal.usda.gov/food-details/170000/nutrients'},
        afcdSource('F006159','olej rzepakowy'),mextSource('17_17079_6','biotyna papryki w proszku'),
        fridaSource,retentionSource,
      ],
    }),
    make('pizza-bunga-rio','Pizza Rio – ciasto puszyste',[
      ...bungaBase,part(generic('pepperoni'),55),
    ],620,{
      brand:'Pizza Bunga',source:'Szacunek receptury',
      aliases:['pizza bunga rio','pizza amerykańska rio','pizza pepperoni','pizza salami pepperoni'],
      servingSizes:bungaPortions(350,620),
      estimateNotes:bungaNotes+' Na wierzch doliczono 55 g salami pepperoni. Przyjęto około 620 g gotowej pizzy L i 350 g dla S (24 cm), proporcjonalnie do powierzchni. Proporcje składników i masa po upieczeniu są szacunkowe. Jeśli znasz wagę swojej porcji, wpisz ją w gramach.',
      recipeSources:[...bungaSources,source('pepperoni'),afcdSource('F006159','olej rzepakowy'),afcdLicense],
    }),
    make('pizza-bunga-barcelona','Pizza Barcelona – ciasto puszyste',[
      ...bungaBase,part(generic('chickenRoasted'),95),part(generic('feta'),45,CHEESE_BAKED),
      part(excludingFiber(generic('sweetCorn')),45),part(excludingFiber(generic('pickledJalapeno')),20),
    ],750,{
      brand:'Pizza Bunga',source:'Szacunek receptury',
      aliases:['pizza bunga barcelona','pizza amerykańska barcelona','pizza kurczak feta kukurydza jalapeno'],
      servingSizes:bungaPortions(420,750),
      estimateNotes:bungaNotes+' Dodatki to 95 g pieczonej piersi kurczaka, 45 g fety, 45 g odsączonej kukurydzy i 20 g marynowanego jalapeño. Przyjęto około 750 g gotowej pizzy L i 420 g dla S (24 cm), proporcjonalnie do powierzchni. Rodzaj ciasta, gramatury i proporcje są założeniami. Jeśli znasz wagę swojej porcji, wpisz ją w gramach.',
      recipeSources:[
        ...bungaSources,source('chickenRoasted'),source('feta'),source('sweetCorn'),source('pickledJalapeno'),
        mextSource('6_06245_8','biotyna zielonej papryki'),chickenBiotinSource,afcdSource('F006159','olej rzepakowy'),afcdLicense,
      ],
    }),
    make('zurek','Żurek z białą kiełbasą i jajkiem',[
      part(excludingFiber(generic('stock')),1000),
      part(excludingFiber(generic('ryeFlour')),50,FLOUR_BOILED),part(zero,450),
      part(excludingFiber(base('potato')),350),part(whiteSausage,300),
      part(generic('boiledEgg'),200),part(favorite('pilos-sour-cream-12'),80),
      part(excludingFiber(generic('garlic')),8),part(excludingFiber(generic('marjoram')),3),
      part(excludingFiber(generic('pepper')),1),
    ],2300,{
      aliases:['żur','żurek domowy','żurek na zakwasie','żurek z ziemniakami'],
      servingSizes:[{label:'300 g',quantity:300},{label:'400 g',quantity:400},{label:'500 g',quantity:500}],
      estimateNotes:'Żurek na zakwasie żytnim z białą kiełbasą, jajkami, ziemniakami i śmietaną 12%. Na partię przyjęto 1000 g bulionu drobiowego, 500 g wymieszanego zakwasu (oszacowanego jak 50 g mąki żytniej w 450 g wody), 350 g ugotowanych ziemniaków, 300 g białej kiełbasy parzonej, 200 g jajek na twardo bez skorupek, 80 g śmietany, 8 g czosnku, 3 g majeranku i 1 g pieprzu. Masa gotowego dania z dodatkami to około 2300 g. Sól pochodzi głównie z bulionu i kiełbasy, której cukry oszacowano w połowie zakresu podanego na etykiecie. Wariant bez boczku i pieczywa. Mikroskładniki pochodzą z tabel składników, a kiełbasę przybliżono parzoną kiełbasą wieprzową. Fermentację zakwasu przybliżono składem mąki i wody. Waż porcję z kiełbasą, jajkiem i ziemniakami.',
      recipeSources:[
        {name:'Przepis porównawczy – tradycyjny żurek',url:'https://www.kwestiasmaku.com/kuchnia_polska/wielkanoc/zurek/przepis.html'},
        {name:'Sokołów – etykieta białej kiełbasy parzonej',url:'https://sokolow.pl/produkty/kielbasa-biala-parzona'},
        {name:'Kuchnia Lidla – proporcje zakwasu',url:'https://przepisy.lidl.pl/przepis/zakwas-na-zurek'},
        ...stockSources,source('ryeFlour'),source('porkBratwurst'),source('boiledEgg'),source('marjoram'),
        mextSource('11_11189_7','biotyna kiełbasy wieprzowej'),fridaSource,retentionSource,
      ],
    }),
    make('pierogi-onion-olive-oil','Pierogi z cebulą i oliwą',[
      part(excludingFiber(generic('flour')),500,FLOUR_BOILED),part(zero,250),
      part(excludingFiber(base('potato')),500),part(base('tw'),300),
      part(excludingFiber(base('onion')),200,ONION_SAUTEED),part(base('olive'),60),
      part({...zero,salt:100},10),part(excludingFiber(generic('pepper')),0.8),
    ],1750,{
      aliases:['pierogi ruskie','pierogi z cebulką','pierogi z oliwą','pierogi z ziemniakami i twarogiem','pierogi z okrasą'],
      servingSizes:[{label:'150 g',quantity:150},{label:'200 g',quantity:200},{label:'250 g',quantity:250}],
      estimateNotes:'Przyjęto gotowane pierogi ruskie z nadzieniem z ziemniaków i twarogu oraz okrasą z cebuli podsmażonej na oliwie. Na partię założono 500 g mąki pszennej, 250 ml wody, 500 g ugotowanych ziemniaków, 300 g twarogu półtłustego, 200 g cebuli przed smażeniem, 60 g oliwy pozostającej łącznie w cieście i okrasie, 10 g soli i 0,8 g pieprzu. Przyjęto 1750 g gotowego dania razem z okrasą. Węglowodany podano bez błonnika. Witaminy i minerały oszacowano z tabel składników, a dla części witamin w cieście i cebuli uwzględniono straty podczas obróbki. Cebula i oliwa są wliczone w porcję. Wariant bez śmietany.',
      recipeSources:[
        {name:'Przepis porównawczy – pierogi ruskie AniaGotuje',url:'https://aniagotuje.pl/przepis/pierogi-ruskie'},
        source('flour'),source('pepper'),
        {name:'USDA – ziemniaki gotowane, bez soli',url:'https://fdc.nal.usda.gov/food-details/170438/nutrients'},
        {name:'USDA – cebula surowa',url:'https://fdc.nal.usda.gov/food-details/170000/nutrients'},
        {name:'USDA – oliwa z oliwek',url:'https://fdc.nal.usda.gov/food-details/171413/nutrients'},
        mextSource('2_02019_7','biotyna gotowanych ziemniaków'),pepperSource,fridaSource,retentionSource,
      ],
    }),
    make('chicken-mushroom-roulade','Rolada z piersi kurczaka z pieczarkami',[
      part(generic('chickenRoasted'),80),part(generic('mushroomsCooked'),18),
      part(base('oil'),1.5),part(generic('garlicPowder'),.1),part(generic('pepper'),.1),part({...zero,salt:100},.3),
    ],100,{
      aliases:['rolada','rolada mięsna','rolada miesna','rolada drobiowa','kurczak z pieczarkami','rolada z kurczaka'],
      servingSizes:[{label:'100 g',quantity:100},{label:'150 g',quantity:150},{label:'200 g',quantity:200}],
      estimateNotes:'Pieczona rolada z piersi kurczaka z nadzieniem z pieczarek, bez sera, boczku, panierki i sosu. Szacunek na 100 g GOTOWEJ rolady: 80 g upieczonej piersi bez skóry, 18 g ugotowanych pieczarek, 1,5 g oleju rzepakowego pozostałego po przygotowaniu, 0,1 g czosnku suszonego, 0,1 g pieprzu i 0,3 g soli. Pieczarki po obróbce oszacowano tabelą gotowanych pieczarek; tłuszcz doliczono osobno. Proporcje nadzienia, ilość oleju i odparowanie zmieniają wynik. Waż całą gotową roladę lub jej plastry, razem z farszem. Biotynę z pieczarek oszacowano z tabeli pieczarek smażonych bez oleju.',
      recipeSources:[
        source('chickenRoasted'),source('mushroomsCooked'),source('garlicPowder'),source('pepper'),
        chickenBiotinSource,afcdSource('F005945','biotyna pieczarek po obróbce'),
        afcdSource('F006159','olej rzepakowy'),garlicPowderSource,pepperSource,afcdLicense,
      ],
    }),
    make('roasted-chicken-breast','Pierś z kurczaka pieczona z przyprawami',[
      part(generic('chickenRoasted'),98.5),part(generic('garlicPowder'),.3),
      part(generic('paprika'),.3),part(generic('pepper'),.1),part({...zero,salt:100},.8),
    ],100,{
      aliases:['pierś pieczona','piers pieczona','pieczony kurczak','kurczak pieczony','pierś z przyprawą do kurczaka','czosnek sól pieprz'],
      servingSizes:[{label:'100 g',quantity:100},{label:'150 g',quantity:150},{label:'200 g',quantity:200}],
      estimateNotes:'Pierś z kurczaka bez skóry, pieczona z przyprawą do kurczaka, czosnkiem, solą i pieprzem. Szacunek na 100 g GOTOWEGO mięsa z przyprawami: 98,5 g upieczonej piersi, 0,3 g czosnku suszonego, 0,3 g papryki, 0,1 g pieprzu i 0,8 g soli łącznie. Nie znamy marki mieszanki, więc przyprawę do kurczaka zastąpiono takim orientacyjnym składem; sól z mieszanki jest już wliczona. Wariant bez panierki, sosu i dodanego oleju. Olej lub masło użyte do pieczenia dopisz osobno. Waż gotowe mięso po pieczeniu, nie surową pierś.',
      recipeSources:[
        source('chickenRoasted'),source('garlicPowder'),source('paprika'),source('pepper'),
        chickenBiotinSource,garlicPowderSource,mextSource('17_17079_6','biotyna papryki w proszku'),pepperSource,afcdLicense,
      ],
    }),
    make('boiled-potatoes','Ziemniaki gotowane',[
      part(base('potato'),100),
    ],100,{
      id:'base:potato',
      aliases:['ziemniaki','ziemniaki gotowane','kartofle','ziemniaki bez masła'],
      servingSizes:[{label:'150 g',quantity:150},{label:'200 g',quantity:200},{label:'300 g',quantity:300}],
      estimateNotes:'Porcja ugotowanych ziemniaków bez dodatku masła, śmietany, oleju i sosu. Biotyna pochodzi z tabeli gotowanych, obranych ziemniaków. Waż ziemniaki po ugotowaniu i odcedzeniu. Dodane tłuszcze i sól zapisuj osobno; odmiana ziemniaków i zawartość wody wpływają na wynik.',
      recipeSources:[
        {name:'USDA – ziemniaki gotowane, bez soli',url:'https://fdc.nal.usda.gov/food-details/170438/nutrients'},
        mextSource('2_02019_7','biotyna gotowanych ziemniaków'),
      ],
    }),
    make('cocoa-crumble-cheesecake','Sernik z kakaową kruszonką (bez rodzynek)',[
      part(pilosQuark,1000),part(generic('flour'),400),part(butter,400),
      part(generic('sugar'),280),part(base('egg'),250),part(generic('eggYolk'),34),
      part(generic('cocoa'),40),part(generic('cornstarch'),40),part(generic('bakingPowder'),8),
    ],2300,{
      aliases:['sernik','sernik królewski','sernik krolewski','sernik Pilos','sernik z wiaderka','sernik kakao','sernik z kruszonką','ciasto serowe'],
      servingSizes:[{label:'80 g',quantity:80},{label:'100 g',quantity:100},{label:'150 g',quantity:150}],
      estimateNotes:'Sernik bez rodzynek, z kakaowym spodem i kruszonką. Receptura szacunkowa w stylu sernika królewskiego: 1 kg twarogu sernikowego Pilos z wiaderka, 400 g mąki, 400 g masła Łaciate (300 g w cieście i 100 g w masie), 280 g cukru, 5 jajek (250 g bez skorupek), 2 żółtka (34 g), 40 g kakao, 40 g skrobi zamiast budyniu bez cukru i 8 g proszku do pieczenia. Przyjęto 2300 g wystudzonego ciasta, bez polewy i skórki cytrynowej. Dla Pilos przyjęto wariant 6% z pomocniczej tabeli Fitatu (108 kcal, 9 g białka, 4,5 g węgli i 6 g tłuszczu na 100 g). Inny wariant twarogu, ilość masła, cukru lub masa po pieczeniu zmieniają wynik. Waż gotowy kawałek razem z kruszonką. Brakujące dane twarogu oszacowano z quarku 4,7% z DTU Frida, a masła Łaciate z niesolonego masła USDA. Witaminy oszacowano z surowców, bez korekty strat podczas pieczenia.',
      recipeSources:[
        {name:'Receptura porównawcza – sernik królewski AniaGotuje',url:CHEESECAKE_URL},
        {name:'Pilos 6% – pomocnicza tabela Fitatu',url:PILOS_QUARK_URL},
        fridaSource,seleniumSource('laciate-butter'),source('flour'),source('cocoa'),source('cornstarch'),
        source('eggYolk'),source('bakingPowder'),afcdSource('F002980','biotyna kakao'),starchSource,afcdLicense,
      ],
    }),
    make('karpatka','Karpatka',[
      // Choux pastry: 1 glass of water, 150 g butter, 1 glass of flour, 4 eggs.
      part(zero,250),part(base('butter'),150),part(generic('flour'),160),part(base('egg'),200),part({...zero,salt:100},1),
      // Cream: 800 ml milk, 2 sugar-free pudding packets, 2 tbsp flour, 120 g sugar, 200 g butter.
      part(generic('milkWhole'),824),part(generic('cornstarch'),70),part(generic('flour'),20),
      part(generic('sugar'),120),part(base('butter'),200),part(generic('powderedSugar'),10),
    ],1700,{
      aliases:['karpatka','ciasto karpatka','karpatka z budyniem','ciasto parzone z kremem','krem budyniowy','ciasto budyniowe'],
      servingSizes:[{label:'100 g',quantity:100},{label:'1 kawałek (1/15 blachy) — 113 g',quantity:113},{label:'1/10 blachy — 170 g',quantity:170}],
      estimateNotes:'Domowa karpatka z ciasta parzonego i kremu budyniowego z masłem według przepisu Winiary na blachę 32 × 23 cm. Na blaty przyjęto 250 ml wody, 150 g masła, 160 g mąki pszennej, 4 jajka (200 g bez skorupek) i 1 g soli. Na krem przyjęto 800 ml mleka 3,2% (około 824 g), 70 g budyniu waniliowego bez cukru (oszacowanego jak skrobia kukurydziana), 20 g mąki, 120 g cukru i 200 g masła. Na wierzch doliczono 10 g cukru pudru. Szacowana masa gotowego ciasta to 1700 g, a energia całej blachy to około 4720 kcal. Winiary podaje 489,5 kcal na 1/10 blachy. Witaminy i minerały oszacowano z tabel surowców. Biotynę uzupełniono z tabel DTU Frida i MEXT, bez korekty strat podczas pieczenia i gotowania.',
      recipeSources:[
        {name:'Karpatka Winiary',url:KARPATKA_URL},source('milkWhole'),source('flour'),source('cornstarch'),
        source('sugar'),source('powderedSugar'),
        {name:'USDA – masło bez soli',url:'https://fdc.nal.usda.gov/food-details/173430/nutrients'},
        {name:'USDA – jajko całe, surowe',url:'https://fdc.nal.usda.gov/food-details/171287/nutrients'},
        fridaSource,starchSource,
      ],
    }),
    make('baked-salmon-olive-oil','Łosoś pieczony na oliwie',[
      part(generic('salmonBaked'),96.5),part(base('olive'),3),
      part({...zero,salt:100},.4),part(generic('pepper'),.1),
    ],100,{
      aliases:['łosoś pieczony','pieczony łosoś','łosoś z piekarnika','łosoś na oliwie','filet z łososia pieczony','łosoś z oliwą'],
      servingSizes:[{label:'100 g',quantity:100},{label:'150 g',quantity:150},{label:'200 g',quantity:200}],
      estimateNotes:'Filet z łososia atlantyckiego hodowlanego, pieczony w piekarniku z oliwą, solą i pieprzem. Szacunek na 100 g GOTOWEJ ryby: 96,5 g pieczonego łososia (tabela USDA dla łososia pieczonego bez tłuszczu), 3 g oliwy, która zostaje na rybie, 0,4 g dodanej soli i 0,1 g pieprzu. Założono około łyżki oliwy (10 g) na 300–350 g surowego filetu; część zostaje na blasze. Pieczenie odparowuje wodę, więc 100 g gotowej ryby to około 125–130 g surowego filetu. Wariant ze skórą, bez masła, panierki i sosu. Dziki łosoś ma mniej tłuszczu. Waż rybę po upieczeniu, bez ości i skóry, jeśli ich nie jesz.',
      recipeSources:[
        source('salmonBaked'),{name:'USDA – oliwa z oliwek',url:'https://fdc.nal.usda.gov/food-details/171413/nutrients'},
        source('pepper'),mextSource('10_10145_7','biotyna pieczonego łososia atlantyckiego'),pepperSource,fridaSource,
      ],
    }),
    make('tomato-soup-noodles','Pomidorowa z makaronem (Lidlomix, bez śmietany)',[
      part(generic('stock'),1000),part(generic('tomatoPuree'),150),part(base('pasta'),200),
      part(generic('garlic'),3),part(generic('parsley'),2),part(generic('basil'),0.2),
      part(generic('oregano'),0.2),part(generic('pepper'),0.1),
    ],1300,{
      aliases:['pomidorowa','zupa pomidorowa','pomidorowa z makaronem','pomidorowa bez śmietany','pomidorowka','pomidorówka','lidlomix pomidorowa','monsieur cuisine pomidorowa'],
      servingSizes:[{label:'300 g',quantity:300},{label:'400 g',quantity:400},{label:'500 g',quantity:500}],
      estimateNotes:'Według wskazanego przepisu Monsieur Cuisine „Zupa pomidorowa z makaronem”, w Twoim wariancie bez śmietany: 1000 g bulionu, 150 g przecieru pomidorowego i 200 g SUCHEGO makaronu gotowanego w zupie. Doliczono ząbek czosnku (3 g), listki z gałązki natki (2 g) oraz szczypty bazylii (0,2 g), oregano (0,2 g) i pieprzu (0,1 g). Pominięto 20 g śmietanki 30% z oryginału. Założono 1300 g gotowej zupy z makaronem po odparowaniu; wchłonięcie bulionu przez makaron nie zwiększa masy całej partii. Bulion oszacowano jak domowy wywar drobiowy USDA, a przecier jak purée pomidorowe bez dodatku soli. Inny bulion, koncentrat zamiast przecieru albo inna masa po gotowaniu zmienią wynik. Nie doliczono dodatkowej soli. Waż całą porcję zupy razem z ugotowanym makaronem; makaron jest już wliczony. '+stockNotes+' Bazylię i oregano przyjęto w postaci suszonej, a biotynę oszacowano z natki pietruszki z uwzględnieniem utraty wody.',
      recipeSources:[
        {name:'Monsieur Cuisine – zupa pomidorowa z makaronem',url:TOMATO_SOUP_URL},
        ...stockSources,source('tomatoPuree'),
        {name:'USDA – makaron pszenny suchy',url:'https://fdc.nal.usda.gov/food-details/168927/nutrients'},
        afcdSource('F006458','suchy makaron pszenny'),source('garlic'),source('parsley'),
        mextSource('6_06223_7','biotyna czosnku'),pepperSource,fridaSource,
      ],
    }),
    make('rosol-noodles','Rosół z makaronem',[
      part(generic('stock'),80),part(generic('noodles'),20),
    ],100,{
      aliases:['rosół','rosol','rosół domowy','zupa z makaronem','bulion drobiowy'],
      servingSizes:[{label:'300 g',quantity:300},{label:'400 g',quantity:400},{label:'500 g',quantity:500}],
      estimateNotes:'Na 100 g gotowej zupy: 80 g domowego wywaru drobiowego i 20 g ugotowanego, lekko solonego makaronu jajecznego. Wywar jest tabelarycznym odpowiednikiem rosołu, bez osobno doliczonego mięsa. Ilość makaronu, tłuszczu i soli może znacznie zmienić wynik. Waż całą porcję zupy z makaronem. '+stockNotes+' Witaminę D makaronu przyjęto z tabeli niesolonego makaronu jajecznego.',
      recipeSources:[...stockSources,source('noodles'),noodlesDSource,afcdSource('F006444','biotyna ugotowanego makaronu jajecznego')],
    }),
    make('italian-pizza','Pizza włoska domowa z mozzarellą i salami',[
      part(pizzaFlour,400),part(zero,220),part(generic('yeast'),4),
      part(generic('sugar'),5),part({...zero,salt:100},6),part(base('olive'),20),
      part(pizzaSauce,200),part(generic('mozzarella'),250,CHEESE_BAKED),part(generic('salami'),100),
    ],1000,{
      aliases:['pizza','pizza włoska','pizza domowa','lidlomix','monsieur cuisine','salami mozzarella'],
      servingSizes:[{label:'100 g',quantity:100},{label:'200 g',quantity:200},{label:'300 g',quantity:300}],
      estimateNotes:'Cała partia: 400 g mąki Basia na pizzę, 220 ml wody, 4 g świeżych drożdży, 5 g cukru, 6 g soli i 20 g oliwy według ciasta Monsieur Cuisine. Dodatki: 200 g sosu Mutti z czosnkiem i bazylią, 250 g mozzarelli pełnotłustej i 100 g salami. Założono 1000 g całej pizzy po pieczeniu (całej partii, także gdy dzielisz ją na kilka pizz). Ser i salami są szacunkami ogólnymi. Brakujące dane o mące Basia i sosie Mutti oszacowano z niewzbogacanej mąki pszennej i przecieru pomidorowego. Tłuszcz i tłuszcze nasycone w sosie zachowują granice z etykiety. '+vitaminsNote,
      recipeSources:[
        {name:'Ciasto – pizza włoska Monsieur Cuisine',url:PIZZA_URL},
        source('mozzarella'),source('salami'),source('yeast'),source('flour'),source('tomatoPuree'),fridaSource,retentionSource,
      ],
    }),
    make('crepes-nutella','Naleśniki z Nutellą',[
      part(crepes,80),part(nutella,20),
    ],100,{
      aliases:['naleśniki','nalesniki','naleśnik nutella','nutella','naleśniki czekoladowe'],
      servingSizes:[{label:'100 g',quantity:100},{label:'150 g',quantity:150},{label:'200 g',quantity:200}],
      estimateNotes:'Na 100 g gotowego dania: 80 g usmażonego naleśnika i 20 g Nutelli. '+crepeNotes+' '+milkNotes+' Błonnik, witaminy i minerały w Nutelli uzupełniono tabelami kremu kakaowo-orzechowego. '+vitaminsNote,
      recipeSources:[
        {name:'Nutella – tabela producenta',url:NUTELLA_URL},source('hazelnutSpread'),
        afcdSource('F008777','krem kakaowo-orzechowy'),afcdLicense,source('flour'),milkSource,fridaSource,retentionSource,
      ],
    }),
    make('crepes-jam','Naleśniki z dżemem',[
      part(crepes,80),part(generic('jam'),20),
    ],100,{
      aliases:['naleśniki','nalesniki','naleśnik dżem','dżem','dzem','marmolada'],
      servingSizes:[{label:'100 g',quantity:100},{label:'150 g',quantity:150},{label:'200 g',quantity:200}],
      estimateNotes:'Na 100 g gotowego dania: 80 g usmażonego naleśnika i 20 g tradycyjnego dżemu z cukrem. Biotynę dżemu oszacowano z tabeli dżemu truskawkowego. '+crepeNotes+' '+milkNotes+' '+vitaminsNote,
      recipeSources:[source('jam'),source('flour'),milkSource,fridaSource,retentionSource],
    }),
  ];
}
