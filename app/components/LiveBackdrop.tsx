"use client";

import { useEffect, useRef } from "react";
import { useStage, type StageState } from "./useStage";

type RGB = [number, number, number];
type Palette = [RGB, RGB, RGB, RGB];

/** The same worlds as the homepage reels: dark to light, one palette per moment. */
const WORLDS: Record<"silk" | "arcade", Palette[]> = {
  // Light on an OLED panel
  silk: [
    [[0, 34, 120], [0, 83, 226], [70, 160, 255], [255, 194, 32]],
    [[2, 8, 44], [0, 74, 214], [0, 206, 255], [96, 255, 214]],
    [[34, 12, 66], [124, 58, 186], [226, 150, 226], [96, 226, 206]],
    [[54, 16, 12], [206, 78, 22], [255, 166, 62], [255, 226, 150]],
  ],
  // A sunlit storefront arcade
  arcade: [
    [[74, 40, 28], [196, 132, 92], [236, 186, 140], [255, 228, 190]],
    [[16, 66, 88], [92, 160, 172], [172, 216, 212], [238, 250, 238]],
    [[120, 76, 52], [222, 186, 150], [248, 224, 194], [255, 245, 226]],
    [[112, 42, 60], [220, 142, 142], [250, 200, 188], [255, 236, 220]],
  ],
};

const HOLD = 6; // seconds a palette stays
const SWEEP = 3; // seconds the next one takes to wash across
const MAX_PIXELS = 1_300_000;
const FRAME = 0.03; // seconds between drawings: slow light looks the same at about 30 a second, for half the work

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const HEAD = `precision highp float;
uniform vec2 size,ptr;uniform float t,w,sun;uniform vec3 A[4],B[4];
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.6+vn(p*2.03+7.1)*.28+vn(p*4.1+3.7)*.12;}
void main(){
 vec2 px=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y),uv=(px-size*.5)/min(size.x,size.y);
 float k=clamp(.5+dot(uv,vec2(.34,.22))+(vn(uv*1.5+5.)-.5)*.45,0.,1.);
 float a=smoothstep(0.,1.,w*1.75-k*.75);
 vec3 c0=mix(A[0],B[0],a),c1=mix(A[1],B[1],a),c2=mix(A[2],B[2],a),c3=mix(A[3],B[3],a),col;
 float an=t*.36;vec2 lp=vec2(cos(an),sin(an));
 float glow=exp(-dot(uv-ptr,uv-ptr)*5.);
`;
const TAIL = ` col+=(h21(px+fract(t*7.)*91.)-.5)*.02;gl_FragColor=vec4(clamp(col,0.,1.),1.);}`;
const SILK = `col=c0*(.55+.6*smoothstep(1.2,0.,length(uv*vec2(.7,1.1))));
 for(int i=0;i<7;i++){float f=float(i);vec2 q=uv;q.x+=.10*sin(f*1.3+lp.x*.8)+ptr.x*.05*(f-3.)*.3;
  float y=-.52+f*.165+.16*sin(q.x*(2.1+.22*f)+f*1.15+lp.x*.7)+.06*sin(q.x*4.7+f*2.4+lp.y*.9)+q.x*(.34-.09*f);
  float e=uv.y-y,wd=.20+.07*sin(f*2.1+q.x*2.3+lp.y);
  float body=smoothstep(0.,.004,e)*exp(-max(e,0.)/wd*1.7),edge=exp(-abs(e)*150.)+.35*exp(-abs(e)*34.);
  float sheen=.5+.5*sin(q.x*3.4+f*1.7+e*9.+lp.y*1.1);
  vec3 rc=mix(c1,c2,sheen);rc=mix(rc,c3,smoothstep(.62,1.,.5+.5*sin(q.x*2.2-f*2.3+lp.x))*.75);
  float pleat=.86+.14*sin(e*120.+q.x*16.+f*3.);
  col=mix(col,col*.35,body*.55);col+=rc*(body*.62*pleat+edge*.30)*(1.+.45*glow);}
 col=col/(1.+.22*col);col=mix(col,col*col*(3.-2.*col),.35);
`;
const ARCH = `float arch(vec2 p,float w,float top,float base){float a=p.y<top?length(vec2(p.x,p.y-top))-w:abs(p.x)-w;return max(a,p.y-base);}
`;
const ARCADE = `float cw=.70,id=floor(uv.x/cw+.5);vec2 p=vec2(uv.x-id*cw,uv.y),gx=uv*1400.;
 float wd=.262,top=-.175,base=.415,s=1.5/min(size.x,size.y);vec2 L=vec2(.105+.05*sun+ptr.x*.03,.070-.02*sun+ptr.y*.02);
 float pl=(fbm(gx*.018)-.5)*.05+(fbm(gx*.16)-.5)*.028,d=arch(p,wd,top,base),fr=arch(p,wd+.030,top,base+.02);
 float tree=fbm(uv*3.1+vec2(t*.035,lp.x*.10))*.6+fbm(uv*7.+vec2(-t*.03,lp.y*.14))*.4,dap=smoothstep(.40,.62,tree+uv.x*.06);
 col=mix(c1*.86,mix(c1,c2,.55),dap)*(1.04-.16*smoothstep(-.5,.5,uv.y));
 col=mix(col,mix(c1,c2,.35)*(.94+.14*smoothstep(-.28,.28,-p.x-p.y)),smoothstep(s,-s,fr));
 col*=1.-.20*exp(-abs(fr)*110.)*step(0.,fr);col+=.07*exp(-abs(fr+.004)*420.);
 vec3 wall=mix(c0,c1,.30+.25*smoothstep(-.45,.45,uv.y));
 float lit=smoothstep(.004,-.004,arch(p-L,wd,top,base+.4));wall=mix(wall,mix(c2,c3,.45+.35*smoothstep(-.3,.4,p.y)),lit*(.80+.20*dap));
 wall=mix(wall,mix(c0,c1,.15),smoothstep(-s,s,arch(p-vec2(.032,.016),wd,top,base+.4)));
 wall*=1.-.22*exp(-max(-d,0.)*26.);col=mix(col,wall,smoothstep(s,-s,d));
 col=mix(col,mix(c2,c1,.35+.5*smoothstep(base,.5,uv.y))*(.92+.12*dap),smoothstep(-s,s,uv.y-base));
 col+=.06*exp(-abs(uv.y-base-.003)*300.);col*=(1.+pl)*(1.+.10*glow);col=mix(col,col*vec3(1.03,1.,.96),.5);
`;

/** A live version of the reels' backgrounds. Fills its (positioned) parent and sits behind its content. */
export default function LiveBackdrop({ world, className = "" }: { world: "silk" | "arcade"; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef<((s: StageState) => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return; // the CSS gradient behind stays

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const palettes = WORLDS[world].map((p) => new Float32Array(p.flat().map((v) => v / 255)));
    let uniforms: Record<string, WebGLUniformLocation | null> = {};
    let ready = false;

    const setup = () => {
      ready = false;
      const program = gl.createProgram();
      const frag = world === "silk" ? HEAD + SILK + TAIL : HEAD.replace("void main(){", ARCH + "void main(){") + ARCADE + TAIL;
      for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]] as const) {
        const shader = gl.createShader(type);
        if (!shader) return;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        if (!gl.isContextLost()) console.warn("LiveBackdrop: shader failed", gl.getProgramInfoLog(program));
        return;
      }
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const at = gl.getAttribLocation(program, "p");
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      uniforms = Object.fromEntries(["size", "ptr", "t", "w", "sun", "A", "B"].map((n) => [n, gl.getUniformLocation(program, n)]));
      ready = true;
    };
    setup();

    let drawnAt = -1;
    const draw = (s: StageState) => {
      if (!ready || (!still && s.time - drawnAt < FRAME)) return;
      drawnAt = s.time;
      const cw = host.clientWidth, ch = host.clientHeight;
      if (!cw || !ch) return;
      const scale = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(MAX_PIXELS / (cw * ch)));
      const W = Math.round(cw * scale), H = Math.round(ch * scale);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); }
      const time = still ? 2 : s.time;
      const step = Math.floor(time / (HOLD + SWEEP)), n = palettes.length;
      const m = Math.min(cw, ch);
      gl.uniform2f(uniforms.size, W, H);
      gl.uniform2f(uniforms.ptr, (s.mx * cw) / (2 * m), (s.my * ch) / (2 * m));
      gl.uniform1f(uniforms.t, time);
      gl.uniform1f(uniforms.w, Math.max(0, (time - step * (HOLD + SWEEP) - HOLD) / SWEEP));
      gl.uniform1f(uniforms.sun, s.travel * 2 - 1);
      gl.uniform3fv(uniforms.A, palettes[step % n]);
      gl.uniform3fv(uniforms.B, palettes[(step + 1) % n]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.style.opacity = "1";
    };
    drawRef.current = draw;
    if (still) draw({ time: 2, enter: 1, travel: 0.5, mx: 0, my: 0 });

    const lost = (e: Event) => { e.preventDefault(); ready = false; canvas.style.opacity = "0"; };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", setup);
    return () => {
      drawRef.current = null;
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", setup);
    };
  }, [world]);

  useStage(hostRef, (s) => drawRef.current?.(s));

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`absolute inset-0 ${className}`}
      style={{ background: world === "silk" ? "linear-gradient(135deg,#022278,#0053e2 55%,#46a0ff)" : "linear-gradient(180deg,#c4845c,#ecba8c)" }}
    >
      <canvas ref={canvasRef} className="h-full w-full opacity-0 transition-opacity duration-700" />
    </div>
  );
}
