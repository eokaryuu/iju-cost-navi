import { useState, useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from "recharts";

// ── 経済指標付き都市データ（2025-2026最新の公開データに基づく概算）──
// taxRate: 外国人居住者の実効所得税率の目安（累進のため年収により変動）
// socialSecurity: 社会保険料率の目安  inflationRate: 直近CPI  gdpGrowth: 直近実質GDP成長率
const CITIES = [
  {
    id:"bangkok", name:"バンコク", country:"タイ", flag:"🇹🇭", color:"#f97316",
    base:{rent:[40000,80000,180000],food:[15000,35000,70000],transport:8000,utilities:12000,internet:2000,gym:3000,entertainment:20000,insurance:15000},
    extra:{couple_rent_add:20000,couple_food_add:12000,child_young_school:30000,child_teen_school:80000,child_food:8000,pet:8000,vehicle:25000},
    initialCost:450000, healthScore:77, safetyScore:60,
    taxRate:15, socialSecurity:5, inflationRate:1.0, gdpGrowth:2.4, rentInflation:4.5, fxVolatility:4, fxTrend:-1.0,
    visa:"DTVビザ(180日)/リタイアメントビザ", tags:["人気No.1","インフラ◎","英語OK"], noteUrl:"https://note.com/ijyu_costnavi/n/ncb11ad3a008e",
    ecoNote:"GDP +2.4%・インフレ低位1%・累進税最高35%",
  },
  {
    id:"kuala_lumpur", name:"クアラルンプール", country:"マレーシア", flag:"🇲🇾", color:"#22c55e",
    base:{rent:[45000,90000,200000],food:[18000,40000,80000],transport:10000,utilities:10000,internet:2500,gym:5000,entertainment:25000,insurance:12000},
    extra:{couple_rent_add:15000,couple_food_add:15000,child_young_school:40000,child_teen_school:90000,child_food:9000,pet:7000,vehicle:30000},
    initialCost:500000, healthScore:70, safetyScore:45,
    taxRate:18, socialSecurity:0, inflationRate:1.2, gdpGrowth:5.1, rentInflation:3.0, fxVolatility:3.5, fxTrend:-0.8,
    visa:"MM2Hビザ(長期居住・審査あり)", tags:["英語公用語","インフラ◎","物価安定"],
    ecoNote:"GDP +5.1%・インフレ1.2%と低位・社会保険なし",
  },
  {
    id:"hanoi", name:"ハノイ", country:"ベトナム", flag:"🇻🇳", color:"#ef4444",
    base:{rent:[30000,60000,140000],food:[10000,25000,55000],transport:6000,utilities:8000,internet:1500,gym:3000,entertainment:15000,insurance:10000},
    extra:{couple_rent_add:10000,couple_food_add:8000,child_young_school:25000,child_teen_school:60000,child_food:6000,pet:5000,vehicle:18000},
    initialCost:380000, healthScore:62, safetyScore:56,
    taxRate:20, socialSecurity:8, inflationRate:3.4, gdpGrowth:8.0, rentInflation:7.0, fxVolatility:5, fxTrend:-1.5,
    visa:"Eビザ(90日)/ビザラン必要な場合も", tags:["最安水準","食事◎","急成長中"],
    ecoNote:"GDP +8.0%の高成長・インフレ3.4%・不動産急騰",
  },
  {
    id:"bali", name:"バリ島", country:"インドネシア", flag:"🇮🇩", color:"#a855f7",
    base:{rent:[35000,75000,160000],food:[12000,30000,65000],transport:12000,utilities:9000,internet:2000,gym:4000,entertainment:20000,insurance:12000},
    extra:{couple_rent_add:12000,couple_food_add:10000,child_young_school:35000,child_teen_school:70000,child_food:7000,pet:6000,vehicle:20000},
    initialCost:420000, healthScore:54, safetyScore:52,
    taxRate:25, socialSecurity:0, inflationRate:2.4, gdpGrowth:5.1, rentInflation:8.0, fxVolatility:6, fxTrend:-2.0,
    visa:"ノマドビザ(B211A・6ヶ月)", tags:["リゾート","ノマド聖地","自然豊か"],
    ecoNote:"GDP +5.1%・インフレ2.4%・ノマド需要で家賃急騰",
  },
  {
    id:"taipei", name:"台北", country:"台湾", flag:"🇹🇼", color:"#3b82f6",
    base:{rent:[60000,110000,220000],food:[20000,45000,90000],transport:8000,utilities:8000,internet:2000,gym:5000,entertainment:25000,insurance:18000},
    extra:{couple_rent_add:20000,couple_food_add:18000,child_young_school:50000,child_teen_school:100000,child_food:10000,pet:9000,vehicle:35000},
    initialCost:550000, healthScore:87, safetyScore:85,
    taxRate:12, socialSecurity:6, inflationRate:1.7, gdpGrowth:8.7, rentInflation:2.5, fxVolatility:3, fxTrend:0.5,
    visa:"ゴールドカードビザ/就労・IT向け", tags:["治安◎","日本に近い","IT環境最高"],
    ecoNote:"GDP +8.7%(半導体好調)・低インフレ・低税率",
  },
  {
    id:"lisbon", name:"リスボン", country:"ポルトガル", flag:"🇵🇹", color:"#f59e0b",
    base:{rent:[90000,160000,300000],food:[35000,65000,120000],transport:10000,utilities:12000,internet:2500,gym:5000,entertainment:30000,insurance:20000},
    extra:{couple_rent_add:30000,couple_food_add:25000,child_young_school:60000,child_teen_school:120000,child_food:15000,pet:12000,vehicle:40000},
    initialCost:800000, healthScore:72, safetyScore:70,
    taxRate:20, socialSecurity:11, inflationRate:2.3, gdpGrowth:1.9, rentInflation:6.0, fxVolatility:4, fxTrend:-0.5,
    visa:"NHRビザ/デジタルノマドビザ", tags:["ヨーロッパ","英語OK","税制優遇"],
    ecoNote:"ユーロ圏・GDP +1.9%・物価上昇中・NHR優遇あり",
  },
  {
    id:"singapore", name:"シンガポール", country:"シンガポール", flag:"🇸🇬", color:"#06b6d4",
    base:{rent:[150000,280000,500000],food:[40000,80000,150000],transport:15000,utilities:18000,internet:3500,gym:12000,entertainment:40000,insurance:25000},
    extra:{couple_rent_add:50000,couple_food_add:35000,child_young_school:100000,child_teen_school:180000,child_food:20000,pet:15000,vehicle:120000},
    initialCost:1200000, healthScore:72, safetyScore:77,
    taxRate:11, socialSecurity:20, inflationRate:1.5, gdpGrowth:4.0, rentInflation:5.0, fxVolatility:2.5, fxTrend:0.8,
    visa:"EPビザ(就労)/Tech.Pass", tags:["低税率","世界トップ都市","治安◎"],
    ecoNote:"GDP +4.0%・所得税最高24%だが低位・家賃が高額",
  },
  {
    id:"tbilisi", name:"トビリシ", country:"ジョージア", flag:"🇬🇪", color:"#ec4899",
    base:{rent:[40000,75000,150000],food:[15000,32000,65000],transport:5000,utilities:10000,internet:2000,gym:4000,entertainment:18000,insurance:10000},
    extra:{couple_rent_add:15000,couple_food_add:12000,child_young_school:30000,child_teen_school:70000,child_food:7000,pet:5000,vehicle:20000},
    initialCost:350000, healthScore:58, safetyScore:76,
    taxRate:20, socialSecurity:2, inflationRate:1.0, gdpGrowth:7.5, rentInflation:5.5, fxVolatility:5, fxTrend:-1.0,
    visa:"1年間ビザなし滞在可(日本人)", tags:["ビザ不要1年","税制優遇","物価安め"], noteUrl:"https://note.com/ijyu_costnavi/n/nf255307794a9",
    ecoNote:"日本人ビザ不要で1年・GDP +7.5%・個人事業1%税制あり",
  },
];

const JAPAN = {
  id:"tokyo", name:"日本（東京）", country:"日本", flag:"🇯🇵", color:"#64748b",
  base:{rent:[70000,120000,220000],food:[35000,55000,95000],transport:12000,utilities:14000,internet:5000,gym:8000,entertainment:25000,insurance:18000},
  extra:{couple_rent_add:40000,couple_food_add:25000,child_young_school:15000,child_teen_school:35000,child_food:12000,pet:10000,vehicle:40000},
  initialCost:300000, healthScore:79, safetyScore:77,
  taxRate:20, socialSecurity:14.5, inflationRate:2.8, gdpGrowth:0.7, rentInflation:1.0, fxVolatility:0, fxTrend:0,
  visa:"移住先ではなく比較の基準（現在地）",
  tags:["基準","医療充実","治安◎"],
  ecoNote:"GDP +0.7%の低成長・インフレ2.8%・社会保険料が重い",
};

// ── 累進課税ブラケット（年収・日本円換算の目安）──
// [年収上限(円), その帯の税率%]。最後の帯はupper:Infinity。為替は1バーツ≒4.3円等の概算で円換算。
// あくまで概算。実際は各国通貨建て＆控除により変動。
const TAX_BRACKETS = {
  bangkok: [   // タイ（1THB≒4.3円換算）
    [645000,0],[1290000,5],[2150000,10],[3440000,15],[4300000,20],[8600000,25],[21500000,30],[Infinity,35]
  ],
  kuala_lumpur: [ // マレーシア（1MYR≒33円換算）
    [165000,0],[660000,1],[1155000,3],[1815000,8],[3300000,13],[6600000,21],[13200000,24],[Infinity,30]
  ],
  hanoi: [     // ベトナム（1VND≒0.0061円、月→年換算）
    [365000,5],[730000,10],[1280000,15],[2190000,20],[2920000,25],[Infinity,35]
  ],
  bali: [      // インドネシア（1IDR≒0.0096円換算）
    [576000,5],[2880000,15],[4800000,25],[48000000,30],[Infinity,35]
  ],
  taipei: [    // 台湾（1TWD≒4.8円換算）
    [2640000,5],[6086000,12],[12173000,20],[22825000,30],[Infinity,40]
  ],
  lisbon: [    // ポルトガル（ユーロ建て・1EUR≒165円換算）
    [1320000,13],[1716000,16.5],[2640000,22],[3432000,25],[4290000,32],[6435000,35.5],[13035000,43.5],[Infinity,48]
  ],
  singapore: [ // シンガポール（1SGD≒115円換算）
    [2300000,0],[3450000,2],[4600000,3.5],[9200000,7],[18400000,11.5],[23000000,15],[Infinity,22]
  ],
  tbilisi: [   // ジョージア（一律20% / 個人事業1%制度あり。ここは給与所得20%）
    [Infinity,20]
  ],
};
// 日本の累進（所得税+住民税の概算）
const JAPAN_BRACKETS = [
  [1950000,15],[3300000,20],[6950000,30],[9000000,33],[18000000,43],[40000000,50],[Infinity,55]
];

// 年収から実効税率(%)を計算
function effectiveTaxRate(annualIncome, brackets) {
  if (annualIncome <= 0) return 0;
  let tax = 0, prev = 0;
  for (const [upper, rate] of brackets) {
    const band = Math.min(annualIncome, upper) - prev;
    if (band > 0) tax += band * (rate/100);
    prev = upper;
    if (annualIncome <= upper) break;
  }
  return (tax / annualIncome) * 100;
}

const LIFESTYLES = [
  {id:"budget",label:"節約",icon:"🌱"},
  {id:"mid",   label:"普通",icon:"🏙️"},
  {id:"luxury",label:"快適",icon:"✨"},
];
const MEMBER_TYPES = [
  {id:"solo",  label:"おひとりさま",icon:"🧍"},
  {id:"couple",label:"カップル",    icon:"👫"},
  {id:"family",label:"家族",        icon:"👨‍👩‍👧"},
];

function calcMonthly(city, {lifestyle, memberType, childAge, numChildren, hasPet, hasVehicle}) {
  const li = lifestyle==="budget"?0:lifestyle==="mid"?1:2;
  const b=city.base, e=city.extra;
  let rent=b.rent[li], food=b.food[li];
  if (memberType!=="solo"){rent+=e.couple_rent_add;food+=e.couple_food_add;}
  if (memberType==="family"&&childAge!=="none"&&numChildren>0){
    rent+=(childAge==="young"?e.child_young_school:e.child_teen_school)*numChildren;
    food+=e.child_food*numChildren;
  }
  let extras=b.transport+b.utilities+b.internet+b.gym+b.entertainment+b.insurance;
  if (hasPet) extras+=e.pet;
  if (hasVehicle) extras+=e.vehicle;
  return rent+food+extras;
}

// 多角的資産推移（params内のparamは%ではなく小数に変換済み前提）
function calcDetailedPath(p) {
  const {monthlyIncome, monthlyExpense, initialSavings, taxRate, socialSecurity,
    inflationRate, gdpGrowth, rentInflation, fxVolatility, fxTrend, years, rentPortion} = p;
  const out = {};
  const SC = [
    {key:"base",       g:1.0, i:1.0, f:1.0},
    {key:"optimistic", g:1.3, i:0.8, f:0.0},
    {key:"pessimistic",g:0.6, i:1.4, f:2.0},
  ];
  SC.forEach(s=>{
    let savings = initialSavings;
    const path=[Math.round(savings/10000)];
    for (let y=1;y<=years;y++){
      const grossIncome = monthlyIncome * Math.pow(1+gdpGrowth*s.g, y);
      const netIncome = grossIncome * (1 - taxRate - socialSecurity);
      const nonRent = monthlyExpense*(1-rentPortion);
      const rentPart = monthlyExpense*rentPortion;
      const infNonRent = nonRent * Math.pow(1+inflationRate*s.i, y);
      const infRent = rentPart * Math.pow(1+rentInflation*s.i, y);
      const totalExp = infNonRent + infRent;
      const fxEffect = 1 + fxTrend*y + fxVolatility*s.f*(y*0.1);
      const yearly = (netIncome - totalExp)*12;
      savings = (savings + yearly) * Math.max(fxEffect, 0.5);
      path.push(Math.round(savings/10000));
    }
    out[s.key]=path;
  });
  return out;
}

function fmtYen(n){return "¥"+n.toLocaleString();}

export default function App() {
  const [tab,setTab]=useState("compare");
  const [lifestyle,setLifestyle]=useState("mid");
  const [memberType,setMemberType]=useState("solo");
  const [childAge,setChildAge]=useState("young");
  const [numChildren,setNumChildren]=useState(1);
  const [hasPet,setHasPet]=useState(false);
  const [hasVehicle,setHasVehicle]=useState(false);
  const [selected,setSelected]=useState(["bangkok","kuala_lumpur","taipei"]);
  const [monthlyIncome,setMonthlyIncome]=useState(350000);
  const [initialSavings,setInitialSavings]=useState(1000000);
  const [simYears,setSimYears]=useState(5);
  const [simCity,setSimCity]=useState("bangkok");
  const [scenario,setScenario]=useState("base");

  // 手動上書き用パラメータ（nullなら都市デフォルト値を使用）
  const [override, setOverride] = useState({});
  const resetOverride = () => setOverride({});

  // ブックマーク（保存）機能
  const [bookmarks, setBookmarks] = useState([]);
  const toggleBookmark = id => setBookmarks(p=>p.includes(id)?p.filter(x=>x!==id):[...p,id]);

  // 円安・円高シナリオ（為替の振れ方を切替）
  const [fxScenario, setFxScenario] = useState("neutral"); // weak_yen | neutral | strong_yen
  const [openDetail, setOpenDetail] = useState(null); // 内訳を開いている都市id

  const simCityObj = CITIES.find(c=>c.id===simCity);

  // 年収（月収×12）から各国の累進実効税率を自動計算
  const annualIncome = monthlyIncome * 12;
  const autoCityTax = useMemo(() => {
    if (!simCityObj) return 0;
    const br = TAX_BRACKETS[simCityObj.id] || [[Infinity, simCityObj.taxRate]];
    return effectiveTaxRate(annualIncome, br);
  }, [simCity, annualIncome]);
  const autoJapanTax = useMemo(() => effectiveTaxRate(annualIncome, JAPAN_BRACKETS), [annualIncome]);

  const toggleCity = id => setSelected(p=>p.includes(id)?p.filter(x=>x!==id):p.length<4?[...p,id]:p);
  const conditions = {lifestyle,memberType,childAge,numChildren,hasPet,hasVehicle};
  const activeCities = CITIES.filter(c=>selected.includes(c.id));
  const sorted = [...activeCities].sort((a,b)=>calcMonthly(a,conditions)-calcMonthly(b,conditions));
  const maxTotal = Math.max(...sorted.map(c=>calcMonthly(c,conditions)),1);

  // 実際に使う指標（手動上書き優先）
  const getParam = (key, cityVal) => override[key] !== undefined && override[key] !== "" ? Number(override[key]) : cityVal;

  const {simData, finalJapan, finalCity, diff} = useMemo(()=>{
    if (!simCityObj || monthlyIncome<=0) return {simData:[],finalJapan:0,finalCity:0,diff:0};
    const li = lifestyle==="budget"?0:lifestyle==="mid"?1:2;
    const japanExpense = calcMonthly(JAPAN, conditions);
    const cityExpense = calcMonthly(simCityObj, conditions);
    const rentPortion = cityExpense>0 ? simCityObj.base.rent[li]/cityExpense : 0.4;

    // 円安が進むと海外資産の円換算価値が上がる（移住先有利）、円高は逆
    const fxAdjust = fxScenario==="weak_yen" ? 1.5 : fxScenario==="strong_yen" ? -1.5 : 0;

    const jp = calcDetailedPath({monthlyIncome, monthlyExpense:japanExpense, initialSavings,
      taxRate:autoJapanTax/100, socialSecurity:JAPAN.socialSecurity/100,
      inflationRate:JAPAN.inflationRate/100, gdpGrowth:JAPAN.gdpGrowth/100,
      rentInflation:JAPAN.rentInflation/100, fxVolatility:JAPAN.fxVolatility/100, fxTrend:JAPAN.fxTrend/100,
      years:simYears, rentPortion:0.40});
    const ct = calcDetailedPath({monthlyIncome, monthlyExpense:cityExpense, initialSavings,
      taxRate:getParam("taxRate",autoCityTax)/100,
      socialSecurity:getParam("socialSecurity",simCityObj.socialSecurity)/100,
      inflationRate:getParam("inflationRate",simCityObj.inflationRate)/100,
      gdpGrowth:getParam("gdpGrowth",simCityObj.gdpGrowth)/100,
      rentInflation:getParam("rentInflation",simCityObj.rentInflation)/100,
      fxVolatility:getParam("fxVolatility",simCityObj.fxVolatility)/100,
      fxTrend:(getParam("fxTrend",simCityObj.fxTrend)+fxAdjust)/100,
      years:simYears, rentPortion});
    const data = Array.from({length:simYears+1},(_,i)=>({
      year:`${i}年後`, "日本":jp[scenario][i], [simCityObj.name]:ct[scenario][i],
    }));
    const fj = jp[scenario][simYears], fc = ct[scenario][simYears];
    return {simData:data, finalJapan:fj, finalCity:fc, diff:fc-fj};
  }, [simCity, monthlyIncome, initialSavings, simYears, conditions, scenario, override, autoCityTax, autoJapanTax, fxScenario]);

  return (
    <div style={{minHeight:"100vh",background:"#080c14",color:"#e8eaf0",fontFamily:"'Noto Sans JP','Hiragino Sans',sans-serif",paddingBottom:60}}>
      <div style={{background:"linear-gradient(160deg,#080c14 0%,#0f1a2e 60%,#080c14 100%)",borderBottom:"1px solid #1a2540",padding:"32px 20px 20px",textAlign:"center",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",inset:0,background:"radial-gradient(ellipse at 50% -10%,rgba(56,189,248,0.10) 0%,transparent 55%)",pointerEvents:"none"}}/>
        <div style={{fontSize:10,letterSpacing:5,color:"#4a7fa5",marginBottom:8,textTransform:"uppercase"}}>Iju Cost Navi</div>
        <h1 style={{fontSize:"clamp(18px,4.5vw,28px)",fontWeight:900,margin:0,background:"linear-gradient(90deg,#e0f2fe,#38bdf8,#818cf8)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",lineHeight:1.2}}>移住コストナビ</h1>
        <p style={{margin:"8px 0 0",color:"#4a7fa5",fontSize:11}}>税率・GDP・インフレ・為替を考慮した移住の参考シミュレーション</p>
        <div style={{display:"flex",gap:6,justifyContent:"center",marginTop:18}}>
          {[["compare","💰 生活費比較"],["simulate","📈 資産シミュレーション"]].map(([id,label])=>(
            <button key={id} onClick={()=>setTab(id)} style={{padding:"7px 16px",borderRadius:999,fontSize:12,fontWeight:700,cursor:"pointer",background:tab===id?"linear-gradient(90deg,#38bdf8,#818cf8)":"rgba(255,255,255,0.06)",border:tab===id?"none":"1px solid #1a2540",color:tab===id?"#fff":"#5a7090"}}>{label}</button>
          ))}
        </div>
      </div>

      <div style={{maxWidth:740,margin:"0 auto",padding:"0 14px"}}>
        <Section label="CONDITIONS" title="共通条件">
          <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:8}}>
            {LIFESTYLES.map(o=><ToggleBtn key={o.id} active={lifestyle===o.id} color="#38bdf8" onClick={()=>setLifestyle(o.id)}><span style={{fontSize:15}}>{o.icon}</span><span style={{fontWeight:700,fontSize:11}}>{o.label}</span></ToggleBtn>)}
          </div>
          <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:8}}>
            {MEMBER_TYPES.map(o=><ToggleBtn key={o.id} active={memberType===o.id} color="#a78bfa" onClick={()=>setMemberType(o.id)}><span style={{fontSize:15}}>{o.icon}</span><span style={{fontWeight:700,fontSize:11}}>{o.label}</span></ToggleBtn>)}
          </div>
          {memberType==="family" && (
            <div style={{padding:"10px 14px",background:"rgba(167,139,250,0.07)",borderRadius:10,border:"1px solid rgba(167,139,250,0.2)",display:"flex",flexWrap:"wrap",gap:10}}>
              <div><div style={{fontSize:10,color:"#a78bfa",marginBottom:5}}>子供の年齢</div><div style={{display:"flex",gap:5}}>
                {[["young","幼児〜小学生"],["teen","中学生以上"]].map(([id,lbl])=><button key={id} onClick={()=>setChildAge(id)} style={{padding:"4px 10px",borderRadius:999,fontSize:11,fontWeight:600,cursor:"pointer",background:childAge===id?"#a78bfa":"rgba(255,255,255,0.05)",border:childAge===id?"none":"1px solid #2a3550",color:childAge===id?"#fff":"#888"}}>{lbl}</button>)}
              </div></div>
              <div><div style={{fontSize:10,color:"#a78bfa",marginBottom:5}}>人数</div><div style={{display:"flex",gap:5}}>
                {[1,2,3].map(n=><button key={n} onClick={()=>setNumChildren(n)} style={{width:30,height:30,borderRadius:7,fontSize:12,fontWeight:700,cursor:"pointer",background:numChildren===n?"#a78bfa":"rgba(255,255,255,0.05)",border:numChildren===n?"none":"1px solid #2a3550",color:numChildren===n?"#fff":"#888"}}>{n}</button>)}
              </div></div>
            </div>
          )}
          <div style={{display:"flex",gap:7,marginTop:8,flexWrap:"wrap"}}>
            <OptionToggle active={hasPet} onClick={()=>setHasPet(p=>!p)} icon="🐾" label="ペットあり"/>
            <OptionToggle active={hasVehicle} onClick={()=>setHasVehicle(p=>!p)} icon="🚗" label="車・バイク所持"/>
          </div>
        </Section>

        {tab==="compare" && (
          <>
            {bookmarks.length>0 && (
              <Section label="SAVED" title={`保存した都市（${bookmarks.length}）`}>
                <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                  {bookmarks.map(id=>{const c=CITIES.find(x=>x.id===id);if(!c)return null;return (
                    <div key={id} style={{display:"flex",alignItems:"center",gap:6,padding:"5px 10px",borderRadius:999,background:`${c.color}18`,border:`1px solid ${c.color}50`,fontSize:12,color:"#fff"}}>
                      <span>{c.flag} {c.name}</span>
                      <span onClick={()=>toggleBookmark(id)} style={{cursor:"pointer",color:c.color,fontSize:14}}>×</span>
                    </div>
                  );})}
                </div>
              </Section>
            )}
            <Section label="STEP" title="比較する都市（最大4つ）">
              <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
                {CITIES.map(city=>{const on=selected.includes(city.id);return <button key={city.id} onClick={()=>toggleCity(city.id)} style={{padding:"6px 12px",borderRadius:999,fontSize:12,fontWeight:on?700:400,cursor:"pointer",background:on?`${city.color}22`:"rgba(255,255,255,0.04)",border:on?`1.5px solid ${city.color}`:"1.5px solid #1e2840",color:on?"#fff":"#666",display:"flex",alignItems:"center",gap:5}}>{city.flag} {city.name}</button>;})}
              </div>
            </Section>
            <Section label="RESULT" title="月間生活費の比較（🇯🇵日本が基準）">
              {/* 日本（東京）基準カード */}
              {(()=>{
                const jpTotal=calcMonthly(JAPAN,conditions);
                const li=lifestyle==="budget"?0:lifestyle==="mid"?1:2;
                let jpRent=JAPAN.base.rent[li]; if(memberType!=="solo")jpRent+=JAPAN.extra.couple_rent_add;
                let jpFood=JAPAN.base.food[li]; if(memberType!=="solo")jpFood+=JAPAN.extra.couple_food_add;
                if(memberType==="family"&&childAge!=="none"&&numChildren>0)jpFood+=JAPAN.extra.child_food*numChildren;
                const jpExtras=jpTotal-jpRent-jpFood;
                const jpOtherItems=[
                  ["🚌 交通",JAPAN.base.transport+(hasVehicle?JAPAN.extra.vehicle:0)],
                  ["💡 光熱費",JAPAN.base.utilities],
                  ["📶 通信",JAPAN.base.internet],
                  ["💪 ジム",JAPAN.base.gym],
                  ["🎉 娯楽",JAPAN.base.entertainment],
                  ["🏥 保険",JAPAN.base.insurance],
                  ...(hasPet?[["🐾 ペット",JAPAN.extra.pet]]:[]),
                ];
                const jpOpen=openDetail==="tokyo";
                return (
                  <div style={{background:"rgba(100,116,139,0.12)",border:"1.5px solid #475569",borderRadius:16,padding:"16px 14px",marginBottom:14,position:"relative"}}>
                    <span style={{position:"absolute",top:10,right:10,background:"#475569",color:"#fff",fontSize:9,fontWeight:700,padding:"2px 8px",borderRadius:999}}>📍 比較の基準</span>
                    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                      <span style={{fontSize:24}}>🇯🇵</span>
                      <div><div style={{fontWeight:800,fontSize:15}}>日本（東京）</div><div style={{fontSize:10,color:"#94a3b8"}}>今住んでいる場合</div></div>
                      <div style={{marginLeft:"auto",textAlign:"right"}}><div style={{fontWeight:900,fontSize:22,color:"#cbd5e1"}}>{fmtYen(jpTotal)}</div><div style={{fontSize:9,color:"#64748b"}}>/ 月</div></div>
                    </div>
                    <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:6,marginBottom:8}}>
                      <div style={{background:"rgba(255,255,255,0.04)",borderRadius:8,padding:"7px 8px",textAlign:"center"}}><div style={{fontSize:9,color:"#5a7090",marginBottom:2}}>🏠 家賃</div><div style={{fontWeight:700,fontSize:12,color:"#cbd5e1"}}>{fmtYen(jpRent)}</div></div>
                      <div style={{background:"rgba(255,255,255,0.04)",borderRadius:8,padding:"7px 8px",textAlign:"center"}}><div style={{fontSize:9,color:"#5a7090",marginBottom:2}}>🍜 食費</div><div style={{fontWeight:700,fontSize:12,color:"#cbd5e1"}}>{fmtYen(jpFood)}</div></div>
                      <div onClick={()=>setOpenDetail(jpOpen?null:"tokyo")} style={{background:"rgba(255,255,255,0.04)",borderRadius:8,padding:"7px 8px",textAlign:"center",cursor:"pointer",border:jpOpen?"1px solid #64748b":"1px solid transparent"}}><div style={{fontSize:9,color:"#5a7090",marginBottom:2}}>⚙️ その他 {jpOpen?"▲":"▼"}</div><div style={{fontWeight:700,fontSize:12,color:"#cbd5e1"}}>{fmtYen(jpExtras)}</div></div>
                    </div>
                    {jpOpen && (
                      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(110px,1fr))",gap:6,marginBottom:8,padding:"10px",background:"rgba(255,255,255,0.02)",borderRadius:10,border:"1px solid #475569"}}>
                        {jpOtherItems.map(([lbl,val])=><div key={lbl} style={{display:"flex",justifyContent:"space-between",fontSize:11,padding:"3px 6px"}}><span style={{color:"#8aa0b8"}}>{lbl}</span><span style={{fontWeight:600,color:"#c8d8f0"}}>{fmtYen(val)}</span></div>)}
                      </div>
                    )}
                    {/* 医療・治安・初期費用 */}
                    <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:6}}>
                      <ScoreBar label="🏥 医療" score={JAPAN.healthScore} color="#94a3b8"/>
                      <ScoreBar label="🛡️ 治安" score={JAPAN.safetyScore} color="#94a3b8"/>
                      <div style={{background:"rgba(255,255,255,0.04)",borderRadius:8,padding:"6px 8px",textAlign:"center"}}><div style={{fontSize:9,color:"#5a7090",marginBottom:2}}>🏠 引越し目安</div><div style={{fontWeight:700,fontSize:11,color:"#94a3b8"}}>{fmtYen(JAPAN.initialCost)}</div></div>
                    </div>
                    <div style={{marginTop:8,fontSize:10,color:"#64748b",textAlign:"center"}}>↓ 各都市が東京と比べてどれだけ安いか表示されます</div>
                  </div>
                );
              })()}
              {sorted.map((city,i)=>{
                const total=calcMonthly(city,conditions);const bar=(total/maxTotal)*100;const isBest=i===0;
                const jpTotal=calcMonthly(JAPAN,conditions);
                const vsJapan=jpTotal-total; // プラスなら東京より安い
                const li=lifestyle==="budget"?0:lifestyle==="mid"?1:2;
                // 家賃と学費を分離
                let rentOnly=city.base.rent[li];
                if(memberType!=="solo"){rentOnly+=city.extra.couple_rent_add;}
                let school=0;
                if(memberType==="family"&&childAge!=="none"&&numChildren>0){school=(childAge==="young"?city.extra.child_young_school:city.extra.child_teen_school)*numChildren;}
                let food=city.base.food[li];
                if(memberType!=="solo"){food+=city.extra.couple_food_add;}
                if(memberType==="family"&&childAge!=="none"&&numChildren>0){food+=city.extra.child_food*numChildren;}
                // その他の内訳
                const otherItems=[
                  ["🚌 交通",city.base.transport+(hasVehicle?city.extra.vehicle:0)],
                  ["💡 光熱費",city.base.utilities],
                  ["📶 通信",city.base.internet],
                  ["💪 ジム",city.base.gym],
                  ["🎉 娯楽",city.base.entertainment],
                  ["🏥 保険",city.base.insurance],
                  ...(hasPet?[["🐾 ペット",city.extra.pet]]:[]),
                ];
                const extras=otherItems.reduce((s,[,v])=>s+v,0);
                const isOpen=openDetail===city.id;
                return (
                  <div key={city.id} style={{background:isBest?`${city.color}14`:"rgba(255,255,255,0.025)",border:isBest?`1.5px solid ${city.color}60`:"1.5px solid #151f35",borderRadius:16,padding:"16px 14px",marginBottom:10,position:"relative"}}>
                    {isBest&&<span style={{position:"absolute",top:10,right:10,background:city.color,color:"#fff",fontSize:9,fontWeight:700,padding:"2px 8px",borderRadius:999}}>最安値 🏆</span>}
                    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                      <span style={{fontSize:24}}>{city.flag}</span>
                      <div><div style={{fontWeight:800,fontSize:15}}>{city.name}</div><div style={{fontSize:10,color:"#4a6080"}}>{city.country}</div></div>
                      <div style={{marginLeft:"auto",textAlign:"right"}}><div style={{fontWeight:900,fontSize:22,color:city.color}}>{fmtYen(total)}</div><div style={{fontSize:9,color:"#4a6080"}}>/ 月</div></div>
                    </div>
                    <div style={{background:"#0f1a2e",borderRadius:999,height:4,marginBottom:10}}><div style={{width:`${bar}%`,height:"100%",background:city.color,borderRadius:999}}/></div>
                    {/* 東京との比較バッジ */}
                    <div style={{marginBottom:12,padding:"7px 12px",borderRadius:9,background:vsJapan>=0?"rgba(34,197,94,0.1)":"rgba(239,68,68,0.1)",border:`1px solid ${vsJapan>=0?"#22c55e44":"#ef444444"}`,display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
                      <span style={{fontSize:11,fontWeight:700,color:vsJapan>=0?"#4ade80":"#f87171"}}>
                        🇯🇵 東京より {vsJapan>=0?`月 ${fmtYen(Math.abs(vsJapan))} 安い ↓`:`月 ${fmtYen(Math.abs(vsJapan))} 高い ↑`}
                      </span>
                      <span style={{fontSize:9,color:"#5a7090"}}>（年 {fmtYen(Math.abs(vsJapan)*12)}）</span>
                    </div>
                    <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:6,marginBottom:school>0?6:10}}>
                      <div style={{background:"rgba(255,255,255,0.04)",borderRadius:8,padding:"7px 8px",textAlign:"center"}}><div style={{fontSize:9,color:"#5a7090",marginBottom:2}}>🏠 家賃</div><div style={{fontWeight:700,fontSize:12,color:city.color}}>{fmtYen(rentOnly)}</div></div>
                      <div style={{background:"rgba(255,255,255,0.04)",borderRadius:8,padding:"7px 8px",textAlign:"center"}}><div style={{fontSize:9,color:"#5a7090",marginBottom:2}}>🍜 食費</div><div style={{fontWeight:700,fontSize:12,color:city.color}}>{fmtYen(food)}</div></div>
                      <div onClick={()=>setOpenDetail(isOpen?null:city.id)} style={{background:"rgba(255,255,255,0.04)",borderRadius:8,padding:"7px 8px",textAlign:"center",cursor:"pointer",border:isOpen?`1px solid ${city.color}55`:"1px solid transparent"}}><div style={{fontSize:9,color:"#5a7090",marginBottom:2}}>⚙️ その他 {isOpen?"▲":"▼"}</div><div style={{fontWeight:700,fontSize:12,color:city.color}}>{fmtYen(extras)}</div></div>
                    </div>
                    {/* 学費は家族のときだけ別表示 */}
                    {school>0 && (
                      <div style={{background:"rgba(167,139,250,0.1)",border:"1px solid rgba(167,139,250,0.25)",borderRadius:8,padding:"7px 12px",marginBottom:10,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                        <span style={{fontSize:11,color:"#c4b5fd"}}>🎓 学費（子{numChildren}人・インター校目安）</span>
                        <span style={{fontWeight:700,fontSize:13,color:"#c4b5fd"}}>{fmtYen(school)}</span>
                      </div>
                    )}
                    {/* その他の内訳（タップで展開）*/}
                    {isOpen && (
                      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(110px,1fr))",gap:6,marginBottom:10,padding:"10px",background:"rgba(255,255,255,0.02)",borderRadius:10,border:`1px solid ${city.color}33`}}>
                        {otherItems.map(([lbl,val])=><div key={lbl} style={{display:"flex",justifyContent:"space-between",fontSize:11,padding:"3px 6px"}}><span style={{color:"#8aa0b8"}}>{lbl}</span><span style={{fontWeight:600,color:"#c8d8f0"}}>{fmtYen(val)}</span></div>)}
                      </div>
                    )}
                    <div style={{background:"rgba(255,255,255,0.03)",borderRadius:8,padding:"7px 10px",marginBottom:8,fontSize:10,color:"#5a8090"}}>📊 {city.ecoNote}</div>
                    {/* 医療・治安スコア＋初期費用 */}
                    <div style={{fontSize:8,color:"#3a5070",marginBottom:4}}>🏥治安は Numbeo国際指標準拠（100点満点・高いほど良い）</div>
                    <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:6,marginBottom:8}}>
                      <ScoreBar label="🏥 医療" score={city.healthScore} color={city.color}/>
                      <ScoreBar label="🛡️ 治安" score={city.safetyScore} color={city.color}/>
                      <div style={{background:"rgba(255,255,255,0.04)",borderRadius:8,padding:"6px 8px",textAlign:"center"}}>
                        <div style={{fontSize:9,color:"#5a7090",marginBottom:2}}>✈️ 初期費用</div>
                        <div style={{fontWeight:700,fontSize:11,color:city.color}}>{fmtYen(city.initialCost)}</div>
                      </div>
                    </div>
                    <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                      {city.tags.map(tag=><span key={tag} style={{background:`${city.color}20`,color:city.color,fontSize:9,fontWeight:600,padding:"2px 7px",borderRadius:999,border:`1px solid ${city.color}40`}}>{tag}</span>)}
                      <SmallBtn onClick={()=>toggleBookmark(city.id)}>{bookmarks.includes(city.id)?"★ 保存済み":"☆ 保存"}</SmallBtn>
                    </div>
                    {/* ビザ情報は常時表示 */}
                    <div style={{marginTop:8,padding:"8px 12px",background:"rgba(255,255,255,0.05)",borderRadius:7,fontSize:11,color:"#93c5fd",borderLeft:`3px solid ${city.color}`}}>🛂 {city.visa}</div>
                    {/* note誘導ボタン：記事があれば開く、なければ準備中 */}
                    {city.noteUrl ? (
                      <button onClick={()=>window.open(city.noteUrl,"_blank","noopener")} style={{marginTop:10,width:"100%",padding:"10px",borderRadius:10,cursor:"pointer",background:`linear-gradient(90deg,${city.color}, ${city.color}cc)`,border:"none",color:"#fff",fontSize:12,fontWeight:700}}>
                        📖 {city.name}移住の完全ガイドを読む →
                      </button>
                    ) : (
                      <button onClick={()=>{}} style={{marginTop:10,width:"100%",padding:"10px",borderRadius:10,cursor:"not-allowed",background:`linear-gradient(90deg,${city.color}18,${city.color}0c)`,border:`1px solid ${city.color}33`,color:`${city.color}aa`,fontSize:12,fontWeight:700}}>
                        📖 {city.name}移住の完全ガイド（準備中）
                      </button>
                    )}
                  </div>
                );
              })}
            </Section>
          </>
        )}

        {tab==="simulate" && (
          <>
            <Section label="STEP 1" title="あなたの収入・貯蓄">
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                <InputField label="月収（税引前）" value={monthlyIncome} onChange={setMonthlyIncome} unit="円"/>
                <InputField label="現在の貯蓄" value={initialSavings} onChange={setInitialSavings} unit="円"/>
                <div style={{gridColumn:"1/-1"}}><div style={{fontSize:10,color:"#4a7fa5",marginBottom:6}}>シミュレーション期間</div><div style={{display:"flex",gap:6}}>
                  {[3,5,10,15].map(y=><button key={y} onClick={()=>setSimYears(y)} style={{flex:1,padding:"7px",borderRadius:9,fontSize:12,fontWeight:700,cursor:"pointer",background:simYears===y?"linear-gradient(90deg,#38bdf8,#818cf8)":"rgba(255,255,255,0.05)",border:"none",color:simYears===y?"#fff":"#888"}}>{y}年</button>)}
                </div></div>
              </div>
            </Section>

            <Section label="STEP 2" title="移住先を選ぶ">
              <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
                {CITIES.map(city=><button key={city.id} onClick={()=>{setSimCity(city.id);resetOverride();}} style={{padding:"6px 12px",borderRadius:999,fontSize:12,fontWeight:simCity===city.id?700:400,cursor:"pointer",background:simCity===city.id?`${city.color}22`:"rgba(255,255,255,0.04)",border:simCity===city.id?`1.5px solid ${city.color}`:"1.5px solid #1e2840",color:simCity===city.id?"#fff":"#666",display:"flex",alignItems:"center",gap:5}}>{city.flag} {city.name}</button>)}
              </div>
            </Section>

            {/* 手動上書き可能な経済パラメータ */}
            {simCityObj && (
              <Section label="STEP 3" title="経済パラメータ（自動表示・編集可）">
                <div style={{fontSize:10,color:"#4a6080",marginBottom:10}}>所得税率は<span style={{color:simCityObj.color}}>あなたの年収（{(annualIncome/10000).toLocaleString()}万円）から累進課税で概算</span>。すべて編集できます。<span style={{color:"#5a7090"}}>※控除や為替で変わるため、移住先を絞る参考値としてご利用ください。</span></div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                  <ParamField label="所得税率(累進・自動)" suffix="%" cityVal={Number(autoCityTax.toFixed(1))} ov={override.taxRate} onChange={v=>setOverride(o=>({...o,taxRate:v}))} color={simCityObj.color}/>
                  <ParamField label="社会保険料率" suffix="%" cityVal={simCityObj.socialSecurity} ov={override.socialSecurity} onChange={v=>setOverride(o=>({...o,socialSecurity:v}))} color={simCityObj.color}/>
                  <ParamField label="インフレ率" suffix="%" cityVal={simCityObj.inflationRate} ov={override.inflationRate} onChange={v=>setOverride(o=>({...o,inflationRate:v}))} color={simCityObj.color}/>
                  <ParamField label="GDP成長率(昇給率)" suffix="%" cityVal={simCityObj.gdpGrowth} ov={override.gdpGrowth} onChange={v=>setOverride(o=>({...o,gdpGrowth:v}))} color={simCityObj.color}/>
                  <ParamField label="家賃上昇率" suffix="%" cityVal={simCityObj.rentInflation} ov={override.rentInflation} onChange={v=>setOverride(o=>({...o,rentInflation:v}))} color={simCityObj.color}/>
                  <ParamField label="為替トレンド" suffix="%/年" cityVal={simCityObj.fxTrend} ov={override.fxTrend} onChange={v=>setOverride(o=>({...o,fxTrend:v}))} color={simCityObj.color}/>
                </div>
                <div style={{marginTop:8,padding:"8px 12px",background:"rgba(255,255,255,0.03)",borderRadius:8,fontSize:10,color:"#5a8090"}}>
                  💡 参考：同じ年収だと日本の実効税率は約{autoJapanTax.toFixed(1)}%、{simCityObj.name}は約{autoCityTax.toFixed(1)}%（社会保険料は別途）
                </div>
                {Object.keys(override).length>0 && (
                  <button onClick={resetOverride} style={{marginTop:10,padding:"6px 14px",borderRadius:8,fontSize:11,fontWeight:600,cursor:"pointer",background:"rgba(255,255,255,0.06)",border:"1px solid #2a3550",color:"#93c5fd"}}>↺ 自動値に戻す</button>
                )}
              </Section>
            )}

            <Section label="STEP 4" title="景気シナリオ">
              <div style={{fontSize:10,color:"#4a6080",marginBottom:10}}>移住先の経済が今後どう動くかで、資産は変わります。3パターンで比べられます。</div>
              <div style={{display:"flex",gap:6}}>
                {[["base","想定どおり","📊"],["optimistic","景気が良い場合","📈"],["pessimistic","景気が悪い場合","📉"]].map(([id,label,icon])=>(
                  <button key={id} onClick={()=>setScenario(id)} style={{flex:1,padding:"10px 6px",borderRadius:10,cursor:"pointer",fontSize:11,fontWeight:700,lineHeight:1.4,background:scenario===id?(id==="optimistic"?"rgba(34,197,94,0.2)":id==="pessimistic"?"rgba(239,68,68,0.2)":"rgba(56,189,248,0.2)"):"rgba(255,255,255,0.04)",border:scenario===id?(id==="optimistic"?"1.5px solid #22c55e":id==="pessimistic"?"1.5px solid #ef4444":"1.5px solid #38bdf8"):"1.5px solid #1e2840",color:scenario===id?(id==="optimistic"?"#4ade80":id==="pessimistic"?"#f87171":"#38bdf8"):"#888"}}>
                    <div style={{fontSize:16,marginBottom:3}}>{icon}</div>{label}
                  </button>
                ))}
              </div>
            </Section>

            <Section label="STEP 5" title="為替の動き">
              <div style={{fontSize:10,color:"#4a6080",marginBottom:10}}>円安が進むと海外資産の価値が上がり、円高だと逆になります。</div>
              <div style={{display:"flex",gap:6}}>
                {[["weak_yen","円安が進む","💴↓"],["neutral","現状ペース","➡️"],["strong_yen","円高に戻る","💴↑"]].map(([id,label,icon])=>(
                  <button key={id} onClick={()=>setFxScenario(id)} style={{flex:1,padding:"10px 6px",borderRadius:10,cursor:"pointer",fontSize:11,fontWeight:700,lineHeight:1.4,background:fxScenario===id?"rgba(251,191,36,0.18)":"rgba(255,255,255,0.04)",border:fxScenario===id?"1.5px solid #fbbf24":"1.5px solid #1e2840",color:fxScenario===id?"#fde68a":"#888"}}>
                    <div style={{fontSize:15,marginBottom:3}}>{icon}</div>{label}
                  </button>
                ))}
              </div>
            </Section>

            {simCityObj && simData.length>0 && (
              <>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,margin:"20px 0 0"}}>
                  <div style={{background:"rgba(100,116,139,0.12)",border:"1px solid #2a3550",borderRadius:14,padding:"14px 16px",textAlign:"center"}}><div style={{fontSize:9,color:"#64748b",marginBottom:4}}>🇯🇵 日本のまま {simYears}年後</div><div style={{fontWeight:900,fontSize:20,color:"#94a3b8"}}>{finalJapan.toLocaleString()}万円</div></div>
                  <div style={{background:`${simCityObj.color}14`,border:`1px solid ${simCityObj.color}50`,borderRadius:14,padding:"14px 16px",textAlign:"center"}}><div style={{fontSize:9,color:simCityObj.color,marginBottom:4}}>{simCityObj.flag} {simCityObj.name} {simYears}年後</div><div style={{fontWeight:900,fontSize:20,color:simCityObj.color}}>{finalCity.toLocaleString()}万円</div></div>
                </div>
                <div style={{margin:"10px 0 16px",padding:"10px 16px",background:diff>=0?"rgba(34,197,94,0.08)":"rgba(239,68,68,0.08)",border:`1px solid ${diff>=0?"#22c55e44":"#ef444444"}`,borderRadius:12,textAlign:"center"}}>
                  <span style={{fontSize:12,color:diff>=0?"#4ade80":"#f87171",fontWeight:700}}>{diff>=0?"✅":"⚠️"} {simYears}年後の差額：{diff>=0?"+":""}{diff.toLocaleString()}万円　{diff>=0?"移住の方がお得！":"日本の方がコスト低め"}</span>
                </div>
                <div style={{background:"rgba(255,255,255,0.02)",border:"1px solid #151f35",borderRadius:14,padding:"16px 8px"}}>
                  <div style={{fontSize:11,color:"#5a7090",marginBottom:4,paddingLeft:6}}>資産推移グラフ（万円）</div>
                  <div style={{fontSize:9,color:"#3a5070",marginBottom:12,paddingLeft:6}}>※ 税率・社会保険料・インフレ・GDP成長・家賃上昇・為替を複合考慮</div>
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={simData} margin={{top:5,right:12,left:-8,bottom:5}}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1a2540"/>
                      <XAxis dataKey="year" tick={{fill:"#4a6080",fontSize:10}} axisLine={{stroke:"#1a2540"}} tickLine={false}/>
                      <YAxis tick={{fill:"#4a6080",fontSize:9}} axisLine={false} tickLine={false} tickFormatter={v=>`${v}万`}/>
                      <Tooltip contentStyle={{background:"#0f1a2e",border:"1px solid #1a2540",borderRadius:10,fontSize:11}} formatter={(v,name)=>[`${Number(v).toLocaleString()}万円`,name]}/>
                      <Legend wrapperStyle={{fontSize:10,color:"#8899aa"}}/>
                      <ReferenceLine y={Math.round(initialSavings/10000)} stroke="#2a3550" strokeDasharray="4 4"/>
                      <Line type="monotone" dataKey="日本" stroke="#64748b" strokeWidth={2.5} dot={{fill:"#64748b",r:3}}/>
                      <Line type="monotone" dataKey={simCityObj.name} stroke={simCityObj.color} strokeWidth={3} dot={{fill:simCityObj.color,r:4}}/>
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div style={{marginTop:10,padding:"10px 14px",background:"rgba(255,255,255,0.02)",border:"1px solid #141e30",borderRadius:10,fontSize:10,color:"#3a5070",lineHeight:1.8}}>※「想定どおり」は公開データの実績値。「景気が良い場合」は成長+30%・インフレ-20%。「景気が悪い場合」は成長-40%・インフレ+40%・為替悪化を想定。投資リターンは含みません。税率は累進のため年収で変動します。参考値としてご利用ください。</div>
              </>
            )}
          </>
        )}

        <div style={{marginTop:16,padding:"10px 14px",background:"rgba(255,255,255,0.02)",border:"1px solid #141e30",borderRadius:10,fontSize:10,color:"#3a5070",lineHeight:1.8}}>
          <div style={{color:"#5a7090",fontWeight:600,marginBottom:4}}>📅 データ更新日：2026年6月時点</div>
          ※ 数値は2025〜2026年の公開データ(World Bank/各国統計/Trading Economics等)に基づく概算です。為替・物価変動・居住エリアにより大きく異なります。医療・治安スコアはNumbeo等の国際指標(医療の質・治安の良さ)を参考に、100点満点(高いほど良い)で簡易化した目安で、公式な評価ではありません。
        </div>
      </div>
    </div>
  );
}

function Section({label,title,children}){return <div style={{margin:"22px 0 0"}}><div style={{display:"flex",alignItems:"baseline",gap:8,marginBottom:10}}><span style={{fontSize:9,letterSpacing:3,color:"#2a5070",fontWeight:700}}>{label}</span><span style={{fontSize:13,fontWeight:700,color:"#c8d8f0"}}>{title}</span></div>{children}</div>;}
function ToggleBtn({active,color,onClick,children}){return <button onClick={onClick} style={{flex:"1 1 90px",padding:"9px 10px",borderRadius:10,cursor:"pointer",textAlign:"left",background:active?`${color}18`:"rgba(255,255,255,0.03)",border:active?`1.5px solid ${color}`:"1.5px solid #1a2540",color:active?"#fff":"#666",display:"flex",flexDirection:"column",gap:2,transition:"all .2s"}}>{children}</button>;}
function OptionToggle({active,onClick,icon,label}){return <button onClick={onClick} style={{padding:"7px 13px",borderRadius:9,cursor:"pointer",background:active?"rgba(251,191,36,0.15)":"rgba(255,255,255,0.04)",border:active?"1.5px solid #fbbf24":"1.5px solid #1a2540",color:active?"#fde68a":"#666",display:"flex",alignItems:"center",gap:6,fontSize:12,fontWeight:active?700:400}}><span style={{fontSize:15}}>{icon}</span>{label}{active&&<span style={{fontSize:9,color:"#fbbf24"}}>✓</span>}</button>;}
function SmallBtn({onClick,children}){return <button onClick={onClick} style={{background:"rgba(255,255,255,0.05)",color:"#5a7090",fontSize:9,fontWeight:600,padding:"2px 9px",borderRadius:999,border:"1px solid #1e2840",cursor:"pointer"}}>{children}</button>;}
function ScoreBar({label,score,color}){
  return (
    <div style={{background:"rgba(255,255,255,0.04)",borderRadius:8,padding:"6px 8px",textAlign:"center"}}>
      <div style={{fontSize:9,color:"#5a7090",marginBottom:3}}>{label}</div>
      <div style={{display:"flex",alignItems:"center",gap:4,justifyContent:"center"}}>
        <div style={{flex:1,background:"#0f1a2e",borderRadius:999,height:4}}><div style={{width:`${score}%`,height:"100%",background:color,borderRadius:999}}/></div>
        <span style={{fontSize:10,fontWeight:700,color:color}}>{score}</span>
      </div>
    </div>
  );
}

function InputField({label,value,onChange,unit}){
  const [raw,setRaw]=useState(value===0?"":String(value));
  const handleChange=e=>{const v=e.target.value.replace(/[^0-9]/g,"");setRaw(v);onChange(v===""?0:Number(v));};
  return <div><div style={{fontSize:10,color:"#4a7fa5",marginBottom:5}}>{label}</div><div style={{display:"flex",alignItems:"center",gap:4,background:"rgba(255,255,255,0.05)",border:"1px solid #1a2540",borderRadius:9,padding:"8px 12px"}}><input type="text" inputMode="numeric" value={raw} placeholder="0" onChange={handleChange} style={{background:"transparent",border:"none",color:"#e8eaf0",fontSize:14,fontWeight:600,width:"100%",outline:"none"}}/><span style={{fontSize:10,color:"#4a6080",whiteSpace:"nowrap"}}>{unit}</span></div></div>;
}

// 自動表示＋手動上書き対応のパラメータ入力
function ParamField({label,suffix,cityVal,ov,onChange,color}){
  const isOverridden = ov!==undefined && ov!=="";
  // 編集中はov（空欄含む）を表示、未編集なら自動値を表示
  const displayVal = ov!==undefined ? ov : String(cityVal);
  const handleChange=e=>{const v=e.target.value.replace(/[^0-9.\-]/g,"");onChange(v);};
  return (
    <div>
      <div style={{fontSize:10,color:"#4a7fa5",marginBottom:5,display:"flex",alignItems:"center",gap:5}}>
        {label}
        {isOverridden && <span style={{fontSize:8,color:color,background:`${color}20`,padding:"1px 5px",borderRadius:999}}>編集中</span>}
      </div>
      <div style={{display:"flex",alignItems:"center",gap:4,background:"rgba(255,255,255,0.05)",border:isOverridden?`1.5px solid ${color}80`:"1px solid #1a2540",borderRadius:9,padding:"8px 12px"}}>
        <input
          type="text"
          inputMode="decimal"
          value={displayVal}
          placeholder="0"
          onFocus={e=>e.target.select()}
          onChange={handleChange}
          style={{background:"transparent",border:"none",color:isOverridden?color:"#e8eaf0",fontSize:14,fontWeight:600,width:"100%",outline:"none"}}
        />
        <span style={{fontSize:10,color:"#4a6080",whiteSpace:"nowrap"}}>{suffix}</span>
      </div>
    </div>
  );
}