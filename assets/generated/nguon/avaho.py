import os,sys; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py')).read())
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'khoi.py')).read())
# ----- HO
CAM=(1,.27,.006); TRANG=(.92,.82,.66); DEN=(.012,.004,.002); DOM=(.55,.09,.002)
def mau_ho(p):
    x,y,z=p; ax=abs(x); n=noise.noise(Vector((x*3.1,y*3.1,z*3.1)))
    c=tron(CAM,DOM,(z-.15)*1.1)
    # vang trang: mom, cam, ma, may
    w=max(1-((ax/.62)**2+((z+.45)/.42)**2)if y<-.55 else 0, 1-(((ax-.32)/.27)**2+((z-.5)/.14)**2) if y<-.6 else 0, (ax-.72)*2.2 if z<-.12 else 0, (-.55-z)*3)
    c=tron(c,TRANG,w*4)
    soc=False
    a=math.atan2(z-.0,ax)
    if ax>.66-.1*n and -.65<z<.65 and abs(math.sin((z+n*.09)*9.5+ax*2.2))>.84: soc=True
    if z>.55 and y<.2 and ax<.6 and abs(math.sin((x+n*.05)*13))>.8 and z<1.05: soc=True   # soc tran
    if y<-.7 and ax<.34 and (abs(z-.78)<.045 or abs(z-.95)<.045): soc=True             # chu vuong
    if y<-.7 and ax<.05 and .7<z<1.02: soc=True
    if y>.1 and abs(math.sin(x*7+n*.6))>.82: soc=True
    return DEN if soc else c
def ho_dau():
    ds=[((0,0,.05),(1.08,.92,1.0),(0,0,0)),((0,-.3,.45),(.85,.62,.55),(0,0,0)),((0,-.25,-.55),(.62,.6,.42),(0,0,0))]
    for s in(-1,1):
        ds+=[((s*.72,-.15,-.28),(.62,.55,.56),(0,s*.3,0)),((s*.27,-.9,-.32),(.36,.34,.29),(0,0,0)),((s*.42,-.72,.42),(.36,.24,.17),(0,s*.28,0)),((s*.76,.02,.86),(.36,.18,.38),(0,s*.45,0))]
        for i in range(5): a=-.15-i*.19; ds.append(((s*(1.12-.04*i),.0+.02*i,a),(.34,.14,.1),(0,s*(.25+i*.22),0)))   # long ma
    ds+=[((0,-.95,-.03),(.2,.3,.4),(0,0,0)),((0,.55,-1.0),(.8,.6,.8),(0,0,0))]
    o=[khoi('ho',ds,mau_ho,.55,.04,(38,.18,.03))]
    for s in(-1,1):
        o.append(ball(.21,(s*.79,-.14,.9),den_('tai'+str(s),(.75,.2,.14),.6),'ho',sc=(1,.3,1.1)))
        mat_('ho',o,(s*.4,-.82,.19),.175,False,(1,.55,.01),True)
        o.append(ong('ho',[(s*.15,-.98,.3),(s*.4,-1.04,.42),(s*.68,-.86,.34)],[.035,.06,.02],den_('mi'+str(s),DEN,.3)))
        o.append(ong('ho',[(s*.2,-.99,.13),(s*.4,-1.0,.03),(s*.6,-.88,.14)],[.02,.035,.015],den_('md'+str(s),DEN,.3)))
        for i in range(3):
            o.append(ong('ho',[(s*.3,-1.2,-.3-i*.09),(s*.9,-1.28,-.28-i*.16),(s*1.55,-1.05,-.38-i*.27)],[.014,.01,.002],mat('rau',(1,.95,.85),0,.3,Emission_Color=(1,.95,.85,1),Emission_Strength=.35)[0],6))
            o.append(ball(.028,(s*(.16+.1*i),-1.235+.02*i,-.26-.04*(i%2)),den_('cham',DEN),'ho',seg=8))
        o.append(ong('ho',[(s*.24,-1.08,-.5),(s*.25,-1.13,-.7),(s*.2,-1.08,-.88)],[.075,.045,.004],den_('nanh',(.95,.9,.75),.15,Coat_Weight=1),12))
        o.append(ong('ho',[(s*.17,-.96,-.82),(s*.17,-1.01,-.68),(s*.15,-.98,-.56)],[.05,.03,.003],den_('nanh2',(.95,.9,.75),.15,Coat_Weight=1),10))
    o.append(ball(.36,(0,-.82,-.68),den_('hong',(.16,.004,.004),.3),'ho',sc=(1,.6,.62)))
    o.append(ball(.19,(0,-1.03,-.78),den_('luoi',(.75,.05,.07),.25,Coat_Weight=.6),'ho',sc=(1.1,.8,.45)))
    o.append(khoi('ho',[((0,-.78,-.98),(.38,.34,.16),(0,0,0))],lambda p:TRANG,.55,.04))
    o.append(khoi('ho',[((0,-1.18,-.06),(.2,.12,.085),(0,0,0)),((0,-1.19,-.14),(.1,.1,.11),(0,0,0))],lambda p:(.32,.03,.025),.18,.02))
    return o
dat(ho_dau(),(0,0,2.1),0,1.0); S.render.film_transparent=True; S.render.image_settings.color_mode='RGBA'
cd.lens=54; cam.location=(0,-10.9,2.2); cam.rotation_euler=(Vector((0,0,2.1))-cam.location).to_track_quat('-Z','Y').to_euler(); cd.sensor_height=12.4; cd.dof.use_dof=False; S.cycles.samples=64
den((1,.35,.05),(1,.7,.2),300); the_gioi((.35,.18,.1),.9); S.render.filepath=OUT; bpy.ops.render.render(write_still=True)
