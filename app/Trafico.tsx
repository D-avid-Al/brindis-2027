export default function Trafico(){
 return <svg className="trafico" viewBox="0 0 1536 1024" aria-hidden="true" focusable="false">
  <defs>
   <radialGradient id="luz-calida"><stop stopColor="#fff6d8"/><stop offset=".24" stopColor="#ffd889" stopOpacity=".9"/><stop offset="1" stopColor="#ffc053" stopOpacity="0"/></radialGradient>
   <radialGradient id="luz-roja"><stop stopColor="#fff0cd"/><stop offset=".25" stopColor="#ff947a" stopOpacity=".9"/><stop offset="1" stopColor="#ff5334" stopOpacity="0"/></radialGradient>
  </defs>
  {[0,1,2].map(i=><g key={"ida"+i} opacity=".69">
   <circle r="4.6" fill="url(#luz-calida)"/><circle cx="4" r="3.6" fill="url(#luz-calida)"/>
   <animateMotion path="M 965 790 Q 946 853 923 908 T 876 1034" dur="5.6s" begin={(-1.83*i)+"s"} calcMode="spline" keyTimes="0;1" keySplines=".7 0 .91 1" repeatCount="indefinite"/>
  </g>)}
  {[0,1].map(i=><g key={"vuelta"+i} opacity=".58">
   <circle r="4.4" fill="url(#luz-roja)"/><circle cx="4" r="3.7" fill="url(#luz-roja)"/>
   <animateMotion path="M 1174 1037 Q 1067 918 1010 854 T 978 789" dur="6.4s" begin={(-3.05*i)+"s"} calcMode="spline" keyTimes="0;1" keySplines=".14 .31 .27 1" repeatCount="indefinite"/>
  </g>)}
 </svg>
}
