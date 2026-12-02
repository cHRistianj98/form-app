import ingredients from './dishIngredients.json' with {type:'json'};
import {applyIngredientEstimate} from './dishIngredientEstimates.js';
import {calculateDish} from './dishNutrition.js';
import {enrichGenericFood} from './genericNutrition.js';
import {MINERAL_KEYS,NUTRIENT_FIELDS,VITAMIN_KEYS} from './nutrients.js';

const mcdNutrition='https://cdn.mcdonalds.pl/uploads/20261110125702/352978-tabela-wo-8-11-2023-mop.pdf?openOutsideMcd=true';
const pasibusNutrition='https://pasibus.pl/wp-content/uploads/2026/11/PASIBUS_ALERGENY_WROCLAW.pdf';
const micros=[...MINERAL_KEYS,...VITAMIN_KEYS];
const unknownNutrition=Object.fromEntries(NUTRIENT_FIELDS.map(key=>[key,null]));
const brandMcDonald='McDonald’s';
const base=id=>enrichGenericFood({id:`base:${id}`});
const ingredient=id=>applyIngredientEstimate(ingredients[id].nutrients,id);
const part=(food,quantity)=>({food,quantity});
const bun=base('roll');
const beef=ingredient('beefPatty');
const cheese=ingredient('processedCheese');
const pickles=ingredient('dillPickles');
const mayo=ingredient('mayonnaise');
const lettuce=ingredient('icebergLettuce');
const onion=applyIngredientEstimate(base('onion'),'base:onion');
const jalapeno=ingredient('pickledJalapeno');
const usCheeseburger=ingredients.mcdCheeseburger;
const breadedChicken=ingredient('breadedChickenTenders');
const roastChicken=ingredient('chickenRoasted');
const chickenWithBiotin={...breadedChicken,biotin:roastChicken.biotin*breadedChicken.protein/roastChicken.protein};

function restaurantFood({id,name,brand=brandMcDonald,grams,portion,ingredients,reference,sourceUrl=mcdNutrition,aliases,notes,imageNote}) {
  const estimate=calculateDish(ingredients,grams);
  const estimatedKeys=portion.fiber==null?[...micros,'fiber']:micros;
  const fromReference=key=>reference?.nutrients[key]!=null&&!reference.partialNutrients.includes(key);
  const values=Object.fromEntries(estimatedKeys.map(key=>[key,fromReference(key)?reference.nutrients[key]:estimate[key]]));
  const declared=Object.fromEntries(Object.entries(portion).map(([key,value])=>[key,value*100/grams]));
  const mass=new Intl.NumberFormat('pl-PL',{maximumFractionDigits:2});
  return {
    id:`favorite:${id}`,name,brand,unit:'g',source:'Dane sieci i szacunek',sourceUrl,
    image:`/foods/fav-${id}.webp`,imageFit:'contain',...(imageNote?{imageNote}:{}),
    ...unknownNutrition,...values,...declared,
    partialNutrients:estimate.partialNutrients.filter(key=>estimatedKeys.includes(key)&&!fromReference(key)),
    defaultQuantity:grams,aliases,
    servingSizes:[
      {label:`Cała porcja — ${mass.format(grams)} g`,quantity:grams},
      {label:`Pół porcji — ${mass.format(grams/2)} g`,quantity:grams/2},
    ],
    labelNote:'Kalorie, makro, cukry, tłuszcze nasycone i sól pochodzą z oficjalnej tabeli na porcję. Widok na 100 g przelicza wartości z tej porcji.',
    estimateNotes:`${notes} Witaminy i minerały są orientacyjne i zależą od składu oraz ilości dodatków.`,
  };
}

export const RESTAURANT_FOODS=[
  restaurantFood({
    id:'mcd-cheeseburger',name:'Cheeseburger',grams:120.5,
    portion:{kcal:306,protein:16,carbs:30,fat:13,sugars:7.3,saturatedFat:6.1,salt:1.6,fiber:2.3},
    aliases:['chessburger','cheeseburger z maca','cheeseburger z maka','cheeseburger mcdonalds','czizburger'],
    reference:usCheeseburger,
    ingredients:[part(bun,52),part(beef,43),part(cheese,12),part(pickles,5),part(onion,2),part(ingredients.tomatoPuree.nutrients,5),part(ingredients.yellowMustard.nutrients,1.5)],
    notes:'Gramaturę około 120,5 g odtworzono z porównania energii na 100 g i na kanapkę. Błonnik pochodzi z polskiej tabeli McDonald’s. Mikroskładniki oszacowano według amerykańskiego Cheeseburgera McDonald’s z USDA FoodData Central (170320), z uzupełnieniem braków na podstawie składu. Założono 52 g bułki pszennej z tabeli porównawczej DTU Frida, 43 g gotowej wołowiny, 12 g sera topionego oraz pikle i sosy. Przecier pomidorowy przybliża ketchup.',
  }),
  restaurantFood({
    id:'mcd-jalapeno-burger',name:'Jalapeño Burger',grams:121,
    portion:{kcal:303,protein:14,carbs:28,fat:14,sugars:5.9,saturatedFat:4.1,salt:1.47,fiber:2.2},
    aliases:['burger jalapeno','jalapeno burger z maca','jalapeno burger z maka','jalapeno burger mcdonalds'],
    ingredients:[part(bun,54),part(beef,43),part(jalapeno,8),part(mayo,9),part(onion,3),part(ingredient('hotChiliSauce'),4)],
    notes:'Gramaturę około 121 g odtworzono z porównania energii na 100 g i na kanapkę. Błonnik pochodzi z polskiej tabeli McDonald’s. Szacunek mikro opiera się na 54 g bułki pszennej (DTU Frida), 43 g gotowej wołowiny, 8 g marynowanego jalapeño, 9 g majonezu, 3 g cebuli i 4 g sosu chili użytego jako odpowiednik sosu green pepper (USDA FoodData Central).',
  }),
  restaurantFood({
    id:'mcd-mcwrap-bacon-deluxe',name:'McWrap Bekon DeLuxe',grams:261.5,
    portion:{kcal:648,protein:25,carbs:59,fat:33,sugars:6.9,saturatedFat:5.2,salt:2.7,fiber:3.7},
    aliases:['mcwrap z bekonem','mcwrap z kurczakiem i bekonem','mcwrap chrupiący bekon deluxe','mcwrap bekon mcdonalds','mcwrap bekon z maca','mcwrap bekon z maka','mcwrap bacon deluxe'],
    ingredients:[
      part(base('tortilla'),75),part(chickenWithBiotin,102),part(ingredient('cookedBacon'),16),
      part(ingredient('tomatoRaw'),30),part(lettuce,18.5),part(ingredient('honeyMustardDressing'),20),
    ],
    notes:'Gramaturę około 261,5 g odtworzono z porównania energii na 100 g i na wrap. Błonnik pochodzi z polskiej tabeli McDonald’s. Wersja z panierowanym kurczakiem i bekonem. Przyjęto 75 g tortilli pszennej, 102 g panierowanego kurczaka, 16 g bekonu, 30 g pomidora, 18,5 g sałaty i 20 g sosu miodowo-musztardowego. Dane porównawcze pochodzą z USDA FoodData Central, a biotynę kurczaka oszacowano z pieczonej piersi (AFCD F002590) według zawartości białka.',
  }),
  restaurantFood({
    id:'pasibus-cziss',name:'Cziss (Cheeseburger)',brand:'Pasibus',grams:122,sourceUrl:pasibusNutrition,
    portion:{kcal:342,protein:13,carbs:27,fat:20,sugars:4,saturatedFat:6,salt:2},
    aliases:['cheeseburger z pasibusa','chessburger z pasibusa','burger cziss','2pak cziss','kid pak cziss'],
    ingredients:[part(bun,47),part(beef,42),part(cheese,12),part(pickles,6),part(lettuce,5),part(mayo,10)],
    notes:'Wartości dla jednej kanapki Cziss według tabeli Pasibusa dla lokali wrocławskich. Szacunek witamin, minerałów i błonnika oparto na 47 g bułki (porównawcza bułka pszenna DTU Frida), 42 g gotowej wołowiny, 12 g sera topionego, 6 g pikli, 5 g sałaty i 10 g sosu przybliżonego majonezem (USDA FoodData Central).',
    imageNote:'Burger wykadrowany ze zdjęcia zestawu 2PAK Cziss. Wartości dotyczą samej kanapki.',
  }),
];
