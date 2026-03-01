import { useState, useEffect, useRef } from "react";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from "recharts";

// ── Animated Counter with easing ──
function AnimNum({ value, prefix="", suffix="", decimals=0, duration=1400 }) {
  const [d, setD] = useState(0);
  const ref = useRef();
  useEffect(() => {
    const num = parseFloat(value) || 0;
    let start = null;
    const go = ts => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const e = 1 - Math.pow(1 - p, 4);
      setD(num * e);
      if (p < 1) ref.current = requestAnimationFrame(go);
    };
    ref.current = requestAnimationFrame(go);
    return () => cancelAnimationFrame(ref.current);
  }, [value, duration]);
  return <>{prefix}{d.toFixed(decimals)}{suffix}</>;
}

// ── SVG Sparkline ──
function Spark({ data, color, w=64, h=22 }) {
  if (!data?.length) return null;
  const mn = Math.min(...data), mx = Math.max(...data), rng = mx - mn || 1;
  const pts = data.map((v,i) => `${(i/(data.length-1))*w},${h-((v-mn)/rng)*h}`).join(" ");
  return (
    <svg width={w} height={h} style={{ display:"block", opacity:0.7 }}>
      <polyline fill="none" stroke={color} strokeWidth="1.5" points={pts} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ── Canvas Particle Network ──
function Particles() {
  const ref = useRef(null);
  const anim = useRef();
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize(); window.addEventListener("resize", resize);
    const pts = Array.from({length:60}, () => ({
      x: Math.random()*c.width, y: Math.random()*c.height,
      vx: (Math.random()-0.5)*0.4, vy: (Math.random()-0.5)*0.4,
      r: Math.random()*1.8+0.4, o: Math.random()*0.35+0.08,
      phase: Math.random()*Math.PI*2,
    }));
    let t = 0;
    const draw = () => {
      t += 0.01;
      ctx.clearRect(0,0,c.width,c.height);
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x<0||p.x>c.width) p.vx*=-1;
        if (p.y<0||p.y>c.height) p.vy*=-1;
        const pulse = 0.5 + 0.5*Math.sin(t*2+p.phase);
        ctx.beginPath();
        ctx.arc(p.x,p.y,p.r*(0.8+pulse*0.4),0,Math.PI*2);
        ctx.fillStyle = `rgba(99,102,241,${p.o*pulse})`;
        ctx.fill();
      });
      for (let i=0;i<pts.length;i++) for (let j=i+1;j<pts.length;j++) {
        const dx=pts[i].x-pts[j].x, dy=pts[i].y-pts[j].y;
        const dist=Math.sqrt(dx*dx+dy*dy);
        if (dist<130) {
          ctx.beginPath(); ctx.moveTo(pts[i].x,pts[i].y); ctx.lineTo(pts[j].x,pts[j].y);
          ctx.strokeStyle=`rgba(99,102,241,${0.08*(1-dist/130)})`;
          ctx.lineWidth=0.6; ctx.stroke();
        }
      }
      anim.current = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(anim.current); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} style={{ position:"fixed", inset:0, width:"100%", height:"100%", pointerEvents:"none", zIndex:0 }} />;
}

// ── Rotating Gradient Border Card ──
function GlowCard({ children, style, delay=0, className="" }) {
  const [vis, setVis] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVis(true), delay); return () => clearTimeout(t); }, [delay]);
  return (
    <div className={`glow-card ${className}`} style={{
      ...style,
      opacity: vis ? 1 : 0,
      transform: vis ? "translateY(0) scale(1)" : "translateY(18px) scale(0.97)",
      transition: `all 0.6s cubic-bezier(0.16,1,0.3,1)`,
    }}>
      {children}
    </div>
  );
}

// ── Health Ring SVG ──
function HealthRing({ score=87 }) {
  const r=38, cx=48, cy=48, circ=2*Math.PI*r;
  const [offset, setOffset] = useState(circ);
  useEffect(() => { setTimeout(() => setOffset(circ*(1-score/100)), 100); }, [score]);
  const color = score>=80?"#10B981":score>=60?"#F59E0B":"#EF4444";
  return (
    <svg width={96} height={96} viewBox="0 0 96 96">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="5" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="5"
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        transform={`rotate(-90 ${cx} ${cy})`}
        style={{ transition:"stroke-dashoffset 2s cubic-bezier(0.16,1,0.3,1)", filter:`drop-shadow(0 0 6px ${color}66)` }} />
      <text x={cx} y={cy-4} textAnchor="middle" fill="#F0F8FF" fontSize="20" fontWeight="700" fontFamily="sans-serif">{score}</text>
      <text x={cx} y={cy+12} textAnchor="middle" fill="rgba(212,226,240,0.5)" fontSize="7" fontFamily="monospace" letterSpacing="0.15em">HEALTH</text>
    </svg>
  );
}

// ── Data ──
const revenueData = [
  {month:"Aug",arr:1.24,target:1.1,new:0.18,expansion:0.06,churn:-0.04},
  {month:"Sep",arr:1.41,target:1.25,new:0.22,expansion:0.08,churn:-0.05},
  {month:"Oct",arr:1.58,target:1.42,new:0.19,expansion:0.07,churn:-0.04},
  {month:"Nov",arr:1.72,target:1.60,new:0.24,expansion:0.09,churn:-0.06},
  {month:"Dec",arr:1.85,target:1.78,new:0.21,expansion:0.07,churn:-0.05},
  {month:"Jan",arr:2.04,target:1.96,new:0.28,expansion:0.11,churn:-0.05},
  {month:"Feb",arr:2.31,target:2.15,new:0.33,expansion:0.09,churn:-0.06},
  {month:"Mar",arr:2.56,target:2.35,new:0.38,expansion:0.12,churn:-0.07},
];
const funnelData = [
  {stage:"Leads",value:3840,conv:100,color:"#6366F1"},
  {stage:"MQLs",value:921,conv:24.0,color:"#8B5CF6"},
  {stage:"SQLs",value:368,conv:40.0,color:"#A78BFA"},
  {stage:"Opps",value:147,conv:39.9,color:"#C4B5FD"},
  {stage:"Closed",value:58,conv:39.5,color:"#DDD6FE"},
];
function seededRng(s){return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646;};}
const rng=seededRng(42);
const sigmaControlData=Array.from({length:24},(_,i)=>({week:`W${i+1}`,rate:+(38.5+(rng()-0.5)*14).toFixed(1),ucl:52.3,lcl:24.7,mean:38.5}));
const cohortData = [
  {cohort:"Aug '24",m0:100,m1:94,m2:89,m3:85,m4:82,m5:80},
  {cohort:"Sep '24",m0:100,m1:95,m2:91,m3:87,m4:84,m5:81},
  {cohort:"Oct '24",m0:100,m1:96,m2:92,m3:89,m4:86,m5:null},
  {cohort:"Nov '24",m0:100,m1:95,m2:93,m3:90,m4:null,m5:null},
  {cohort:"Dec '24",m0:100,m1:97,m2:94,m3:null,m4:null,m5:null},
  {cohort:"Jan '25",m0:100,m1:96,m2:null,m3:null,m4:null,m5:null},
  {cohort:"Feb '25",m0:100,m1:null,m2:null,m3:null,m4:null,m5:null},
];
const velocityData = [
  {week:"W1",velocity:42,deals:8},{week:"W2",velocity:38,deals:11},
  {week:"W3",velocity:51,deals:6},{week:"W4",velocity:44,deals:9},
  {week:"W5",velocity:36,deals:13},{week:"W6",velocity:47,deals:10},
  {week:"W7",velocity:33,deals:14},{week:"W8",velocity:41,deals:12},
];
const kpiCards = [
  {label:"Monthly ARR",num:2.56,prefix:"$",suffix:"M",decimals:2,delta:"+11.5%",up:true,sub:"vs last month",spark:[1.24,1.41,1.58,1.72,1.85,2.04,2.31,2.56],sc:"#6366F1"},
  {label:"Net Revenue Ret.",num:118,suffix:"%",decimals:0,delta:"+4pp",up:true,sub:"expansion > churn",spark:[104,107,109,112,114,115,117,118],sc:"#10B981"},
  {label:"Sigma Level",num:3.2,suffix:"σ",decimals:1,delta:"DPMO 45,007",up:null,sub:"funnel yield",spark:[2.8,2.9,3.0,2.9,3.1,3.0,3.1,3.2],sc:"#F59E0B"},
  {label:"LTV:CAC",num:4.1,suffix:"x",decimals:1,delta:"+0.3x",up:true,sub:"healthy ≥ 3x",spark:[3.2,3.4,3.5,3.6,3.7,3.8,3.9,4.1],sc:"#8B5CF6"},
  {label:"Win Rate",num:39.5,suffix:"%",decimals:1,delta:"+2.1pp",up:true,sub:"opp → closed",spark:[33,34,35,36,37,38,38.5,39.5],sc:"#6366F1"},
  {label:"Avg Sales Cycle",num:41,suffix:" d",decimals:0,delta:"-6 days",up:true,sub:"vs Q3 avg",spark:[52,50,48,47,46,44,43,41],sc:"#10B981"},
];

function getCohortColor(v) {
  if(v===null)return"rgba(255,255,255,0.02)";
  if(v>=95)return"rgba(99,102,241,0.55)";if(v>=90)return"rgba(99,102,241,0.38)";
  if(v>=85)return"rgba(99,102,241,0.25)";if(v>=80)return"rgba(99,102,241,0.15)";
  return"rgba(99,102,241,0.08)";
}

const CTip = ({active,payload,label}) => {
  if(!active||!payload?.length)return null;
  return (
    <div style={{background:"rgba(6,11,20,0.95)",border:"1px solid rgba(99,102,241,0.3)",borderRadius:10,padding:"12px 16px",fontFamily:"monospace",fontSize:11,color:"#E2EDF5",backdropFilter:"blur(16px)",boxShadow:"0 12px 40px rgba(0,0,0,0.5)"}}>
      <div style={{marginBottom:8,color:"rgba(212,226,240,0.5)",fontSize:10,letterSpacing:"0.1em",textTransform:"uppercase"}}>{label}</div>
      {payload.map((p,i)=>(
        <div key={i} style={{color:p.color||p.stroke,marginTop:3,display:"flex",alignItems:"center",gap:6}}>
          <div style={{width:6,height:6,borderRadius:"50%",background:p.color||p.stroke,boxShadow:`0 0 6px ${p.color||p.stroke}`}} />
          {p.name}: {typeof p.value==="number"?(p.name?.includes("ARR")||p.name==="arr"||p.name==="target"?`$${p.value}M`:p.value):p.value}
        </div>
      ))}
    </div>
  );
};

export default function CommandCenter() {
  const [sec, setSec] = useState("revenue");
  const [mounted, setMounted] = useState(false);
  const [time, setTime] = useState(new Date());
  const [funnelAnim, setFunnelAnim] = useState(false);

  useEffect(() => { setTimeout(()=>setMounted(true),50); }, []);
  useEffect(() => { const t=setInterval(()=>setTime(new Date()),1000); return()=>clearInterval(t); }, []);
  useEffect(() => { if(sec==="funnel") { setFunnelAnim(false); setTimeout(()=>setFunnelAnim(true),100); } }, [sec]);

  const navItems = [
    {id:"revenue",label:"Revenue",icon:"📈"},
    {id:"funnel",label:"Funnel",icon:"🔻"},
    {id:"sigma",label:"Six Sigma",icon:"📊"},
    {id:"retention",label:"Retention",icon:"🔄"},
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Space+Grotesk:wght@300;400;500;600;700&family=JetBrains+Mono:wght@300;400;500&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}

        .cc{min-height:100vh;background:#060B14;font-family:'Space Grotesk',sans-serif;color:#D4E2F0;position:relative;overflow-x:hidden;}

        /* ── Animated gradient top bar ── */
        .cc::before{content:'';position:fixed;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,#6366F1,#EC4899,#F59E0B,#10B981,#6366F1);background-size:400% 100%;animation:gradSlide 3s linear infinite;z-index:200;}
        @keyframes gradSlide{0%{background-position:0% 50%;}100%{background-position:400% 50%;}}

        /* ── Morphing background blobs ── */
        .morph-blob{position:fixed;border-radius:50%;filter:blur(80px);pointer-events:none;z-index:0;}
        .blob1{width:500px;height:500px;background:rgba(99,102,241,0.07);top:-150px;right:-100px;animation:blobMove1 12s ease-in-out infinite;}
        .blob2{width:400px;height:400px;background:rgba(236,72,153,0.04);bottom:-100px;left:-100px;animation:blobMove2 15s ease-in-out infinite;}
        .blob3{width:300px;height:300px;background:rgba(16,185,129,0.04);top:40%;left:30%;animation:blobMove3 10s ease-in-out infinite;}
        @keyframes blobMove1{0%,100%{transform:translate(0,0) scale(1);}33%{transform:translate(40px,-30px) scale(1.1);}66%{transform:translate(-20px,40px) scale(0.9);}}
        @keyframes blobMove2{0%,100%{transform:translate(0,0) scale(1);}50%{transform:translate(50px,-40px) scale(1.15);}}
        @keyframes blobMove3{0%,100%{transform:translate(0,0) scale(1);}50%{transform:translate(-30px,30px) scale(1.2);}}

        .topbar{background:rgba(6,11,20,0.88);border-bottom:1px solid rgba(255,255,255,0.05);padding:0 32px;display:flex;align-items:center;justify-content:space-between;height:56px;position:sticky;top:2px;z-index:100;backdrop-filter:blur(24px);}
        .brand{display:flex;align-items:center;gap:12px;}
        .brand-icon{width:32px;height:32px;background:linear-gradient(135deg,#6366F1,#8B5CF6);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:15px;animation:iconPulse 3s ease-in-out infinite;}
        @keyframes iconPulse{0%,100%{box-shadow:0 0 16px rgba(99,102,241,0.3);transform:scale(1);}50%{box-shadow:0 0 28px rgba(99,102,241,0.6);transform:scale(1.05);}}
        .brand-name{font-size:15px;font-weight:600;color:#F0F8FF;}
        .brand-sub{font-family:'JetBrains Mono',monospace;font-size:10px;color:rgba(212,226,240,0.5);letter-spacing:0.1em;}
        .topbar-right{display:flex;align-items:center;gap:18px;}
        .live-chip{display:flex;align-items:center;gap:6px;background:rgba(16,185,129,0.06);border:1px solid rgba(16,185,129,0.15);border-radius:20px;padding:5px 12px;font-family:'JetBrains Mono',monospace;font-size:10px;color:#10B981;letter-spacing:0.08em;}
        .live-dot{width:6px;height:6px;border-radius:50%;background:#10B981;animation:livePulse 1.5s ease-in-out infinite;box-shadow:0 0 8px rgba(16,185,129,0.6);}
        @keyframes livePulse{0%,100%{opacity:1;box-shadow:0 0 8px rgba(16,185,129,0.6);}50%{opacity:0.2;box-shadow:0 0 2px rgba(16,185,129,0.2);}}
        .time-chip{font-family:'JetBrains Mono',monospace;font-size:10px;color:rgba(212,226,240,0.5);letter-spacing:0.08em;}

        .main{padding:32px;max-width:1240px;margin:0 auto;position:relative;z-index:1;}

        .page-header{margin-bottom:32px;display:flex;align-items:center;justify-content:space-between;}
        .page-title{font-family:'Instrument Serif',serif;font-size:38px;color:#F0F8FF;letter-spacing:-0.03em;line-height:1.05;margin-bottom:8px;}
        .page-title em{font-style:italic;background:linear-gradient(135deg,#818CF8,#C084FC);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}
        .page-subtitle{font-family:'JetBrains Mono',monospace;font-size:11px;color:rgba(212,226,240,0.5);letter-spacing:0.08em;}

        /* ── KPI cards with rotating border ── */
        .kpi-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:12px;margin-bottom:32px;}
        @media(max-width:1000px){.kpi-grid{grid-template-columns:repeat(3,1fr);}}
        @media(max-width:600px){.kpi-grid{grid-template-columns:repeat(2,1fr);}}

        .glow-card{position:relative;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:14px;padding:18px;overflow:hidden;transition:all 0.35s cubic-bezier(0.16,1,0.3,1);}
        .glow-card::before{content:'';position:absolute;inset:-1px;border-radius:14px;padding:1px;background:conic-gradient(from var(--angle,0deg),transparent 40%,rgba(99,102,241,0.4) 50%,transparent 60%);-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:0;transition:opacity 0.4s;animation:rotateBorder 4s linear infinite;pointer-events:none;}
        .glow-card:hover::before{opacity:1;}
        .glow-card:hover{transform:translateY(-3px) scale(1.01);box-shadow:0 12px 32px rgba(0,0,0,0.25),0 0 0 1px rgba(99,102,241,0.15);}
        @property --angle{syntax:'<angle>';initial-value:0deg;inherits:false;}
        @keyframes rotateBorder{to{--angle:360deg;}}

        .kpi-label{font-size:10px;font-weight:500;letter-spacing:0.1em;text-transform:uppercase;color:rgba(212,226,240,0.55);margin-bottom:10px;}
        .kpi-value{font-size:24px;font-weight:700;letter-spacing:-0.03em;color:#F0F8FF;line-height:1;margin-bottom:8px;}
        .kpi-delta{font-family:'JetBrains Mono',monospace;font-size:10px;margin-bottom:4px;}
        .kpi-sub{font-size:10px;color:rgba(212,226,240,0.4);}
        .kpi-spark{margin-top:10px;}

        /* ── Nav pills ── */
        .nav-tabs{display:flex;gap:3px;background:rgba(255,255,255,0.02);border-radius:12px;padding:4px;margin-bottom:28px;border:1px solid rgba(255,255,255,0.04);width:fit-content;}
        .nav-tab{padding:10px 22px;font-size:12px;font-weight:500;letter-spacing:0.02em;cursor:pointer;color:rgba(212,226,240,0.55);border:none;border-radius:9px;transition:all 0.3s cubic-bezier(0.16,1,0.3,1);background:transparent;display:flex;align-items:center;gap:7px;position:relative;}
        .nav-tab.active{color:#F0F8FF;background:rgba(99,102,241,0.18);box-shadow:0 2px 12px rgba(99,102,241,0.2),inset 0 1px 0 rgba(255,255,255,0.05);}
        .nav-tab:hover:not(.active){color:rgba(212,226,240,0.7);background:rgba(255,255,255,0.04);}

        /* ── Charts ── */
        .chart-card{background:rgba(255,255,255,0.015);border:1px solid rgba(255,255,255,0.05);border-radius:16px;padding:28px;margin-bottom:16px;backdrop-filter:blur(4px);transition:all 0.3s;}
        .chart-card:hover{border-color:rgba(99,102,241,0.15);box-shadow:0 4px 20px rgba(0,0,0,0.15);}
        .chart-header{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:24px;}
        .chart-title{font-size:15px;font-weight:600;color:#E2EDF5;letter-spacing:-0.01em;margin-bottom:4px;}
        .chart-desc{font-family:'JetBrains Mono',monospace;font-size:10px;color:rgba(212,226,240,0.5);letter-spacing:0.08em;}
        .chart-badge{font-family:'JetBrains Mono',monospace;font-size:10px;padding:5px 14px;border-radius:20px;letter-spacing:0.06em;}

        .grid-2{display:grid;grid-template-columns:1fr 1fr;gap:16px;}
        @media(max-width:768px){.grid-2{grid-template-columns:1fr;}}

        /* ── Funnel ── */
        .funnel-viz{display:flex;flex-direction:column;gap:10px;}
        .funnel-item{display:flex;align-items:center;gap:14px;}
        .funnel-label-col{width:72px;font-size:11px;font-weight:500;color:rgba(212,226,240,0.55);flex-shrink:0;}
        .funnel-bar-track{flex:1;height:38px;background:rgba(255,255,255,0.03);border-radius:8px;overflow:hidden;}
        .funnel-bar-fill{height:100%;border-radius:8px;display:flex;align-items:center;padding-left:14px;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:500;color:rgba(255,255,255,0.9);transition:width 1.2s cubic-bezier(0.16,1,0.3,1);}
        .funnel-pct{width:48px;text-align:right;font-family:'JetBrains Mono',monospace;font-size:11px;color:rgba(212,226,240,0.5);flex-shrink:0;}

        /* ── Cohort ── */
        .cohort-table{width:100%;border-collapse:separate;border-spacing:3px;}
        .cohort-table th{font-family:'JetBrains Mono',monospace;font-size:9px;letter-spacing:0.12em;text-transform:uppercase;color:rgba(212,226,240,0.5);padding:8px 6px;text-align:center;}
        .cohort-table th:first-child{text-align:left;}
        .cohort-table td{padding:8px 6px;text-align:center;font-family:'JetBrains Mono',monospace;font-size:11px;border-radius:6px;transition:all 0.2s;}
        .cohort-table td:hover{transform:scale(1.08);box-shadow:0 0 12px rgba(99,102,241,0.2);}
        .cohort-table td:first-child{text-align:left;color:rgba(212,226,240,0.5);font-size:10px;padding-right:12px;}
        .cohort-table td:first-child:hover{transform:none;box-shadow:none;}

        .sigma-legend{display:flex;gap:24px;margin-top:16px;}
        .sigma-legend-item{display:flex;align-items:center;gap:8px;font-family:'JetBrains Mono',monospace;font-size:10px;color:rgba(212,226,240,0.55);}
        .legend-line{width:20px;height:2px;border-radius:1px;}

        /* ── Section transition ── */
        .sec-enter{animation:secFade 0.5s cubic-bezier(0.16,1,0.3,1) forwards;}
        @keyframes secFade{from{opacity:0;transform:translateY(16px) scale(0.99);}to{opacity:1;transform:translateY(0) scale(1);}}

        /* ── Footer ── */
        .footer{margin-top:48px;padding-top:20px;border-top:1px solid rgba(255,255,255,0.04);display:flex;justify-content:space-between;align-items:center;}
        .footer span{font-family:'JetBrains Mono',monospace;font-size:10px;color:rgba(212,226,240,0.35);letter-spacing:0.1em;}

        ::-webkit-scrollbar{width:6px;}::-webkit-scrollbar-track{background:transparent;}::-webkit-scrollbar-thumb{background:rgba(99,102,241,0.2);border-radius:3px;}
      `}</style>

      <div className="cc">
        <div className="morph-blob blob1" />
        <div className="morph-blob blob2" />
        <div className="morph-blob blob3" />
        <Particles />

        <div style={{position:"relative",zIndex:1}}>
          <div className="topbar">
            <div className="brand">
              <div className="brand-icon">◈</div>
              <div>
                <div className="brand-name">VelocityOps</div>
                <div className="brand-sub">REVENUE INTELLIGENCE PLATFORM</div>
              </div>
            </div>
            <div className="topbar-right">
              <div className="live-chip"><div className="live-dot"/>LIVE SYNC</div>
              <div className="time-chip">{time.toLocaleDateString("en-US",{month:"short",year:"numeric"}).toUpperCase()} · {time.toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit",second:"2-digit"})}</div>
            </div>
          </div>

          <div className="main">
            <div className="page-header" style={{opacity:mounted?1:0,transform:mounted?"translateY(0)":"translateY(14px)",transition:"all 0.7s cubic-bezier(0.16,1,0.3,1)"}}>
              <div>
                <div className="page-title">Revenue Operations <em>Command Center</em></div>
                <div className="page-subtitle">// Full-stack GTM health · Six Sigma process control · HubSpot CRM sync</div>
              </div>
              <HealthRing score={87} />
            </div>

            <div className="kpi-grid">
              {kpiCards.map((k,i) => (
                <GlowCard key={k.label} delay={i*80}>
                  <div className="kpi-label">{k.label}</div>
                  <div className="kpi-value">{mounted ? <AnimNum value={k.num} prefix={k.prefix||""} suffix={k.suffix||""} decimals={k.decimals} /> : "—"}</div>
                  <div className="kpi-delta" style={{color:k.up===null?"#818CF8":k.up?"#10B981":"#EF4444"}}>{k.up===true?"↑ ":k.up===false?"↓ ":""}{k.delta}</div>
                  <div className="kpi-sub">{k.sub}</div>
                  <div className="kpi-spark"><Spark data={k.spark} color={k.sc} /></div>
                </GlowCard>
              ))}
            </div>

            <div className="nav-tabs" style={{opacity:mounted?1:0,transition:"opacity 0.5s ease 0.5s"}}>
              {navItems.map(s => (
                <button key={s.id} className={`nav-tab${sec===s.id?" active":""}`} onClick={()=>setSec(s.id)}>
                  <span style={{fontSize:14}}>{s.icon}</span>{s.label}
                </button>
              ))}
            </div>

            <div style={{opacity:mounted?1:0,transform:mounted?"translateY(0)":"translateY(20px)",transition:"all 0.6s cubic-bezier(0.16,1,0.3,1) 0.3s"}}>
              {sec==="revenue" && (
                <div className="sec-enter" key="rev">
                  <div className="chart-card">
                    <div className="chart-header">
                      <div><div className="chart-title">ARR Growth vs Target</div><div className="chart-desc">MONTHLY RECURRING REVENUE TRAJECTORY · $M</div></div>
                      <div className="chart-badge" style={{background:"rgba(16,185,129,0.06)",border:"1px solid rgba(16,185,129,0.15)",color:"#10B981"}}>↑ +11.5% MoM</div>
                    </div>
                    <ResponsiveContainer width="100%" height={240}>
                      <AreaChart data={revenueData}>
                        <defs><linearGradient id="aG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6366F1" stopOpacity={0.3}/><stop offset="100%" stopColor="#6366F1" stopOpacity={0}/></linearGradient></defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)"/>
                        <XAxis dataKey="month" tick={{fontFamily:"'JetBrains Mono'",fontSize:10,fill:"rgba(212,226,240,0.55)"}} axisLine={false} tickLine={false}/>
                        <YAxis tick={{fontFamily:"'JetBrains Mono'",fontSize:10,fill:"rgba(212,226,240,0.55)"}} axisLine={false} tickLine={false} tickFormatter={v=>`$${v}M`}/>
                        <Tooltip content={<CTip/>}/><Area type="monotone" dataKey="arr" name="ARR" stroke="#6366F1" strokeWidth={2.5} fill="url(#aG)" dot={{fill:"#6366F1",r:3,strokeWidth:2,stroke:"#060B14"}} animationDuration={1800}/>
                        <Line type="monotone" dataKey="target" name="Target" stroke="rgba(212,226,240,0.2)" strokeWidth={1.5} strokeDasharray="6 4" dot={false}/>
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid-2">
                    <div className="chart-card">
                      <div className="chart-header"><div><div className="chart-title">Pipeline Velocity</div><div className="chart-desc">AVG DAYS TO CLOSE · WEEKLY</div></div></div>
                      <ResponsiveContainer width="100%" height={170}>
                        <BarChart data={velocityData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false}/>
                          <XAxis dataKey="week" tick={{fontFamily:"'JetBrains Mono'",fontSize:10,fill:"rgba(212,226,240,0.55)"}} axisLine={false} tickLine={false}/>
                          <YAxis tick={{fontFamily:"'JetBrains Mono'",fontSize:10,fill:"rgba(212,226,240,0.55)"}} axisLine={false} tickLine={false}/>
                          <Tooltip content={<CTip/>}/>
                          <Bar dataKey="velocity" name="Days" fill="#6366F1" opacity={0.65} radius={[5,5,0,0]} animationDuration={1400}/>
                          <ReferenceLine y={41} stroke="#10B981" strokeDasharray="4 2" strokeWidth={1}/>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="chart-card">
                      <div className="chart-header"><div><div className="chart-title">Revenue Waterfall</div><div className="chart-desc">NEW · EXPANSION · CHURN · $M</div></div></div>
                      <ResponsiveContainer width="100%" height={170}>
                        <BarChart data={revenueData.slice(-4)}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false}/>
                          <XAxis dataKey="month" tick={{fontFamily:"'JetBrains Mono'",fontSize:10,fill:"rgba(212,226,240,0.55)"}} axisLine={false} tickLine={false}/>
                          <YAxis tick={{fontFamily:"'JetBrains Mono'",fontSize:10,fill:"rgba(212,226,240,0.55)"}} axisLine={false} tickLine={false} tickFormatter={v=>`$${v}M`}/>
                          <Tooltip content={<CTip/>}/>
                          <Bar dataKey="new" name="New" fill="#6366F1" stackId="a" animationDuration={1200}/>
                          <Bar dataKey="expansion" name="Expansion" fill="#10B981" stackId="a"/>
                          <Bar dataKey="churn" name="Churn" fill="#EF4444" stackId="a" radius={[3,3,0,0]}/>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}

              {sec==="funnel" && (
                <div className="sec-enter" key="fun">
                  <div className="chart-card">
                    <div className="chart-header">
                      <div><div className="chart-title">GTM Funnel Conversion Analysis</div><div className="chart-desc">LEAD → CLOSED WON · STAGE-BY-STAGE YIELD</div></div>
                      <div className="chart-badge" style={{background:"rgba(99,102,241,0.06)",border:"1px solid rgba(99,102,241,0.15)",color:"#818CF8"}}>1.5% overall conv.</div>
                    </div>
                    <div className="funnel-viz">
                      {funnelData.map((row,i) => (
                        <div key={row.stage} className="funnel-item" style={{opacity:funnelAnim?1:0,transform:funnelAnim?"translateX(0)":"translateX(-30px)",transition:`all 0.6s cubic-bezier(0.16,1,0.3,1) ${i*0.12}s`}}>
                          <div className="funnel-label-col">{row.stage}</div>
                          <div className="funnel-bar-track">
                            <div className="funnel-bar-fill" style={{width:funnelAnim?`${row.value/3840*100}%`:"0%",background:`linear-gradient(90deg, ${row.color}55, ${row.color}22)`,borderLeft:`3px solid ${row.color}`,color:row.color,transitionDelay:`${i*0.12}s`}}>
                              {row.value.toLocaleString()}
                            </div>
                          </div>
                          <div className="funnel-pct">{i===0?"—":`${row.conv}%`}</div>
                        </div>
                      ))}
                    </div>
                    <div style={{marginTop:28}}>
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={funnelData.slice(1)}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false}/>
                          <XAxis dataKey="stage" tick={{fontFamily:"'JetBrains Mono'",fontSize:10,fill:"rgba(212,226,240,0.55)"}} axisLine={false} tickLine={false}/>
                          <YAxis tick={{fontFamily:"'JetBrains Mono'",fontSize:10,fill:"rgba(212,226,240,0.55)"}} axisLine={false} tickLine={false} tickFormatter={v=>`${v}%`}/>
                          <Tooltip content={<CTip/>}/>
                          <Bar dataKey="conv" name="Stage Conv %" fill="#6366F1" opacity={0.65} radius={[5,5,0,0]} animationDuration={1400}/>
                          <ReferenceLine y={30} stroke="#F59E0B" strokeDasharray="4 2" strokeWidth={1} label={{value:"Benchmark",fill:"#F59E0B",fontSize:9,fontFamily:"'JetBrains Mono'"}}/>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}

              {sec==="sigma" && (
                <div className="sec-enter" key="sig">
                  <div className="chart-card">
                    <div className="chart-header">
                      <div><div className="chart-title">Six Sigma Control Chart — Win Rate</div><div className="chart-desc">INDIVIDUALS (I-CHART) · UCL/LCL ± 3σ · 24 WEEKS</div></div>
                      <div className="chart-badge" style={{background:"rgba(245,158,11,0.06)",border:"1px solid rgba(245,158,11,0.15)",color:"#F59E0B"}}>3.2σ Process</div>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={sigmaControlData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)"/>
                        <XAxis dataKey="week" tick={{fontFamily:"'JetBrains Mono'",fontSize:10,fill:"rgba(212,226,240,0.55)"}} axisLine={false} tickLine={false}/>
                        <YAxis tick={{fontFamily:"'JetBrains Mono'",fontSize:10,fill:"rgba(212,226,240,0.55)"}} axisLine={false} tickLine={false} tickFormatter={v=>`${v}%`} domain={[10,65]}/>
                        <Tooltip content={<CTip/>}/>
                        <ReferenceLine y={52.3} stroke="rgba(239,68,68,0.5)" strokeDasharray="5 3" strokeWidth={1} label={{value:"UCL 52.3%",fill:"rgba(239,68,68,0.7)",fontSize:9,fontFamily:"'JetBrains Mono'"}}/>
                        <ReferenceLine y={38.5} stroke="rgba(212,226,240,0.2)" strokeDasharray="5 3" strokeWidth={1} label={{value:"μ̄ 38.5%",fill:"rgba(212,226,240,0.5)",fontSize:9,fontFamily:"'JetBrains Mono'"}}/>
                        <ReferenceLine y={24.7} stroke="rgba(239,68,68,0.5)" strokeDasharray="5 3" strokeWidth={1} label={{value:"LCL 24.7%",fill:"rgba(239,68,68,0.7)",fontSize:9,fontFamily:"'JetBrains Mono'"}}/>
                        <Line type="monotone" dataKey="rate" name="Win Rate %" stroke="#6366F1" strokeWidth={2.5} dot={{fill:"#6366F1",r:3,strokeWidth:2,stroke:"#060B14"}} activeDot={{r:7,fill:"#818CF8",stroke:"#6366F1",strokeWidth:2}} animationDuration={1800}/>
                      </LineChart>
                    </ResponsiveContainer>
                    <div className="sigma-legend">
                      <div className="sigma-legend-item"><div className="legend-line" style={{background:"#6366F1"}}/>Win Rate</div>
                      <div className="sigma-legend-item"><div className="legend-line" style={{background:"#EF4444"}}/>Control Limits (±3σ)</div>
                      <div className="sigma-legend-item"><div className="legend-line" style={{background:"rgba(212,226,240,0.2)"}}/>Process Mean</div>
                    </div>
                    <div style={{marginTop:28,display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
                      {[{label:"Sigma Level",val:"3.2σ",color:"#F59E0B"},{label:"Process Mean",val:"38.5%",color:"#6366F1"},{label:"UCL",val:"52.3%",color:"#EF4444"},{label:"DPMO",val:"45,007",color:"#F59E0B"}].map((m,i) => (
                        <GlowCard key={m.label} delay={i*60} style={{padding:"14px"}}>
                          <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:9,letterSpacing:"0.14em",textTransform:"uppercase",color:"rgba(212,226,240,0.55)",marginBottom:8}}>{m.label}</div>
                          <div style={{fontSize:22,fontWeight:700,color:m.color,letterSpacing:"-0.02em"}}>{m.val}</div>
                        </GlowCard>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {sec==="retention" && (
                <div className="sec-enter" key="ret">
                  <div className="chart-card">
                    <div className="chart-header">
                      <div><div className="chart-title">Customer Retention Cohort Analysis</div><div className="chart-desc">MONTHLY COHORTS · % OF ORIGINAL CUSTOMERS RETAINED</div></div>
                      <div className="chart-badge" style={{background:"rgba(16,185,129,0.06)",border:"1px solid rgba(16,185,129,0.15)",color:"#10B981"}}>Avg M5: 81%</div>
                    </div>
                    <div style={{overflowX:"auto"}}>
                      <table className="cohort-table">
                        <thead><tr><th>Cohort</th><th>M+0</th><th>M+1</th><th>M+2</th><th>M+3</th><th>M+4</th><th>M+5</th></tr></thead>
                        <tbody>
                          {cohortData.map(row => (
                            <tr key={row.cohort}>
                              <td>{row.cohort}</td>
                              {["m0","m1","m2","m3","m4","m5"].map(k => (
                                <td key={k} style={{background:getCohortColor(row[k]),color:row[k]!==null?(row[k]>=90?"#E2EDF5":"rgba(212,226,240,0.7)"):"transparent"}}>{row[k]!==null?`${row[k]}%`:""}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div style={{marginTop:28}}>
                      <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={[{month:"M+0",v:100},{month:"M+1",v:95.5},{month:"M+2",v:91.8},{month:"M+3",v:87.8},{month:"M+4",v:84},{month:"M+5",v:80.5}]}>
                          <defs><linearGradient id="rG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6366F1" stopOpacity={0.15}/><stop offset="100%" stopColor="#6366F1" stopOpacity={0}/></linearGradient></defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)"/>
                          <XAxis dataKey="month" tick={{fontFamily:"'JetBrains Mono'",fontSize:10,fill:"rgba(212,226,240,0.55)"}} axisLine={false} tickLine={false}/>
                          <YAxis domain={[70,100]} tick={{fontFamily:"'JetBrains Mono'",fontSize:10,fill:"rgba(212,226,240,0.55)"}} axisLine={false} tickLine={false} tickFormatter={v=>`${v}%`}/>
                          <Tooltip content={<CTip/>}/>
                          <Area type="monotone" dataKey="v" fill="url(#rG)" stroke="none"/>
                          <Line type="monotone" dataKey="v" name="Avg Retention" stroke="#6366F1" strokeWidth={2.5} dot={{fill:"#6366F1",r:4,strokeWidth:2,stroke:"#060B14"}} animationDuration={1800}/>
                          <ReferenceLine y={80} stroke="#10B981" strokeDasharray="4 2" strokeWidth={1} label={{value:"Target 80%",fill:"#10B981",fontSize:9,fontFamily:"'JetBrains Mono'"}}/>
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="footer">
              <span>VELOCITYOPS v2.4.0 · HUBSPOT CRM INTEGRATED</span>
              <span>SIX SIGMA × REVOPS × AI</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
