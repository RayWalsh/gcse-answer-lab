// Fictional content for the prototype: short-answer samples, drills and demo personas.
const D='demonstrated',P='partial',N='not_demonstrated',U='uncertain';
const ol=(q,strong,partial)=>[
 {questionId:q,label:'a strong answer',answer:strong,criteria:{accuracy:D,point:D,context:D,reason:D}},
 {questionId:q,label:'a partly there answer',answer:partial,criteria:{accuracy:D,point:D,context:N,reason:P}},
 {questionId:q,label:'an unclear answer',answer:'It is good because of the thing and that helps them.',criteria:{accuracy:U,point:U,context:U,reason:U}}
];
const ex=(q,strong,partial)=>[
 {questionId:q,label:'a strong answer',answer:strong,criteria:{accuracy:D,point:D,reason:D,development:D}},
 {questionId:q,label:'a partly there answer',answer:partial,criteria:{accuracy:D,point:D,reason:D,development:N}},
 {questionId:q,label:'an unclear answer',answer:'It helps because it is helpful for them.',criteria:{accuracy:U,point:U,reason:U,development:U}}
];
export const shortSamples=[
 ...ol('ol2','A plant-based lunch could meet the rising demand, so customers who want one buy from Leaf & Loaf instead of going elsewhere.','It could sell more.'),
 ...ol('ol4','Collection removes the visit that customers find inconvenient, so existing customers are more likely to use FreshStep again.','It is more convenient.'),
 ...ol('ol14','Pet Pantry does not know how many people want low-allergen food, so research helps it avoid ordering stock that will not sell.','Research reduces risk.'),
 ...ol('ol19','Active Kit could segment by income, offering premium boots to higher earners and cheaper trainers to people on a tighter budget.','By income.'),
 ...ol('ol21','Print & Pick offers same-day collection, so a customer who needs paper today can get it instead of waiting for delivery.','It is local.'),
 ...ex('ex2','Customers may start wanting healthier food. A business could create a low-sugar range, which would attract people who currently avoid its products.','Customers may want healthier food so a business could make it.'),
 ...ex('ex4','Adapting a product costs less than inventing one. The entrepreneur spends less on development, so less money is lost if it does not sell.','It is cheaper because it already exists.'),
 ...ex('ex14','Research shows whether customers want the product. The owner can then avoid stocking unwanted items, so less cash is tied up in unsold goods.','Research shows what customers want so the owner knows.'),
 ...ex('ex19','Segmentation groups similar customers. A business can design its advert for one group, so more of the people who see it are likely to buy.','It lets a business target customers because they are grouped.'),
 ...ex('ex21','Good service makes customers feel valued. They are more likely to return, so the business keeps sales even if a rival is cheaper.','Customers are happier because of good service.')
];
const drill=(id,skill,title,question,options,correct,why)=>({id,skill,title,question,options,correct,why});
export const drills=[
 drill('d-knowledge-1','knowledge','Check the term','Which describes added value?',['Selling price minus the cost of bought-in inputs','Total money from all sales','Money left after every cost'],0,'Added value compares price with bought-in inputs. It is not profit.'),
 drill('d-knowledge-2','knowledge','Primary or secondary?','A café reads a council report on visitor numbers. What is this?',['Primary research','Secondary research','A market test'],1,'The information already existed.'),
 drill('d-application-1','application','Find the case detail','QuickFix has one mechanic. Which point uses that?',['Online booking helps businesses','Fewer phone calls leave the mechanic more time to repair','Technology is modern'],1,'It names the constraint and uses it.'),
 drill('d-application-2','application','Make it about them','A stationery shop offers same-day collection. Which answer applies it?',['Good service raises sales','Someone who needs paper today can collect it','Shops compete on price'],1,'It uses what this shop actually offers.'),
 drill('d-reasoning-1','reasoning','Build the link','A rival cuts prices. What follows first?',['Some price-conscious buyers may switch','Profit definitely falls to zero','The shop must close'],0,'A good chain takes one believable step at a time.'),
 drill('d-reasoning-2','reasoning','Missing link','Research shows low demand → … → less money wasted. What fits?',['The shop orders less stock','The shop is popular','Prices are high'],0,'The middle step explains how the money is saved.'),
 drill('d-depth-1','depth','Take it further','“Sales fall.” What develops it for a café with rent to pay?',['So sales are lower','Revenue falls while rent stays the same, squeezing profit','Competition is bad'],1,'It follows the effect through to the business.'),
 drill('d-depth-2','depth','One more step','“Collection is convenient.” What goes deeper?',['Customers may use it more often, raising revenue if demand covers travel costs','It is very convenient','Convenience is important'],0,'It adds a consequence and a condition.'),
 drill('d-judgement-1','judgement','Weigh it up','Which is an evaluated judgement?',['I choose A because it is best','I choose A if price drives customers away; otherwise B fits better','A and B are both good'],1,'It says when the choice holds.'),
 drill('d-judgement-2','judgement','Spot the drawback','You choose online booking. Which drawback matters most?',['Websites use colour','More bookings than one mechanic can repair','Some people like phones'],1,'It tests the choice against this business.')
];
// Demo personas: fictional evidence only. Tuple: question, date, support, result, gap.
export const DEMO_TODAY='2026-02-20';
export const personas={
 new:{label:'New student',rows:[]},
 building:{label:'Building skills',rows:[
  ['ol2','2026-02-02','independent','ok'],['ol14','2026-02-06','independent','ok'],
  ['ex2','2026-02-09','independent','partial','development'],['ex2','2026-02-09','assisted','ok'],
  ['an2','2026-02-12','independent','partial','context'],['an14','2026-02-17','independent','partial','context']]},
 secure:{label:'Secure student',rows:[
  ['ol2','2026-01-05','independent','ok'],['ol14','2026-01-08','independent','ok'],['ol4','2026-01-12','independent','ok'],['ol19','2026-01-20','independent','ok'],
  ['ex2','2026-01-22','independent','ok'],['ex14','2026-01-26','independent','ok'],['ex4','2026-02-02','independent','ok'],['ex19','2026-02-16','independent','ok'],
  ['an2','2026-02-17','independent','ok'],['an14','2026-02-18','independent','ok']]},
 wobbly:{label:'Mixed and uncertain',rows:[
  ['ol2','2026-02-01','independent','ok'],['ol14','2026-02-03','independent','ok'],
  ['ex2','2026-02-10','independent','miss','development'],['ex14','2026-02-15','independent','miss','development'],
  ['ex4','2026-02-18','independent','abstain']]}
};
