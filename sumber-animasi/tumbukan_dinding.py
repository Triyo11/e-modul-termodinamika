# Sumber animasi public/anim/tumbukan-dinding.* (Manim Community Edition).
# Render: manim -qh -o tumbukan tumbukan_dinding.py TumbukanDinding, lalu ubah ke mp4 (H.264), webm (VP9), dan poster webp.
from manim import *
config.pixel_width=800; config.pixel_height=600; config.frame_rate=60
config.frame_height=8; config.frame_width=8*800/600
config.background_color=WHITE

class TumbukanDinding(Scene):
    def construct(self):
        wx=3.2
        wall=Line([wx,2.9,0],[wx,-2.9,0],color=BLACK,stroke_width=6)
        hatch=VGroup(*[Line([wx,y,0],[wx+0.22,y-0.22,0],color=BLACK,stroke_width=2.5) for y in np.arange(2.9,-2.95,-0.3)])
        self.add(wall,hatch)
        x0=-2.6; xw=wx-0.42
        ball=Circle(radius=0.38,color="#1F5FBF",fill_opacity=1,stroke_width=0)
        mlab=MathTex("m",color=WHITE).scale(0.9).move_to(ball)
        bm=VGroup(ball,mlab).move_to([x0,0,0])
        def panah(arah):
            a=Arrow(ORIGIN,RIGHT*1.15*arah,buff=0,color=BLACK,stroke_width=5,max_tip_length_to_length_ratio=0.35)
            lab=MathTex("v_x" if arah>0 else "-v_x",color=BLACK).scale(1.15)
            g=VGroup(a,lab)
            lab.next_to(a,UP,buff=0.12)
            return g
        kanan=panah(1); kiri=panah(-1)
        kanan.add_updater(lambda g: g.next_to(bm,UP,buff=0.2))
        self.add(bm,kanan)
        self.play(bm.animate.move_to([xw,0,0]),run_time=1.9,rate_func=linear)
        kanan.clear_updaters(); self.remove(kanan)
        kiri.next_to(bm,UP,buff=0.2)
        kiri.add_updater(lambda g: g.next_to(bm,UP,buff=0.2))
        self.add(kiri)
        self.play(bm.animate.move_to([x0+0.5,0,0]),run_time=2.1*(xw-x0-0.5)/(xw-x0) if False else 2.1,rate_func=linear)
