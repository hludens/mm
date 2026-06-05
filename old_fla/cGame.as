/**
 * ...
 * @author ...
 */
class cGame extends MovieClip
{

	public static var selectedTile:cMapEl
	public static var  selectToBuild:Number = 0
	public static var inst:cGame
	public static var sky:MovieClip
	
	public static var playGamer:cMap
	public static var playCPU:cMap
	
	public static var  BuildT_Lancher:Number = 0
	public static var  BuildT_PRO:Number = 1
	public static var  BuildT_Zenit:Number = 2
	public static var  BuildT_Vpp:Number = 3
	public static var  BuildT_SeaPlan:Number = 4
	public static var  BuildT_MisUB:Number = 5
	public static var  BuildT_Radar:Number = 6
	public static var  BuildT_Money:Number = 7
	public static var  BuildT_Build:Number = 8
	public static var  BuildT_Fuel:Number = 9
	public static var  BuildT_Base:Number = 10
	public static var  BuildT_BaseUB:Number = 11;
	public static var  BuildT_Destroy:Number = 12;
	public static var  BuildT_Heli:Number = 13;
	public static var  BuildT_Kamuflag:Number = 14;
	
	public static var  Sovet_Razvedka:Number = 20;
	public static var  Sovet_Udar:Number = 21;
	public static var  Sovet_AntiRadar:Number = 22;
	public static var  Sovet_Remont:Number = 23;
	public static var  Sovet_Sponsor:Number = 24;
	public static var  Sovet_Kamuflag:Number = 25;
	
	public static var  Selected_Sovet:Number = 0;
	
	public var helpText:String
	
	
	public static var  buildObjTitle:Array = 
	[
	"Ракетная пусковая",
	"Пусковая ПРО",
	"Зенитная пушка",
	"Вертолетная база",
	"Морская платформа",
	"Ракетная подводная лодка",
	"Радар",
	"Финансовый центр",
	"Завод",
	"Ядерный реактор",
	"База",
	"Подводная лодка-командный центр",
	"Работы по сносу",
	"глубокая вода",
	"Шельф",
	"Поле",
	"Холм",
	"",
	"",
	"",
	"Razvedka",
	"Udar",
	"AntiRadar",
	"Remont",
	"Sponsor",
	"Kamuflag"
	
	]
	public static var  buildObjText:Array = 
	[
	"Missel Lancer - BABAX",
	"PRO Lancer - Defens ",
	"AA GUN - Defens from helicoper",
	"Helicopter - attack and spy helicopter",
	"Sea Platform - add land",
	"Missel UBot - mobil Roket platform",
	"Radar - incrace defens abiliti",
	"Finance Center - add money",
	"Fabric - add speed constract",
	"Reactor - add speed reload",
	"Base - base",
	"Base UBot - mobil base",
	"Buldoser demount all  building",
	"Deep Sea - no build",
	"Shelf - UBoat, sea platform",
	"Plants AniBuilds",
	"Hills - no builds",
	"",
	"",
	"",
	"Razvedka",
	"Udar",
	"AntiRadar",
	"Remont",
	"Sponsor",
	"Kamuflag"
	]
	//									l	pro	  AA		Vpp  	Sea		UBot  	Rad  $$   Fab  Rea   B   UBase
	public static var tipSpeed:Array = [0.3, 0.35, 0.4,		0.2, 	0.1, 	0.15, 	0.2, 0.1, 0.2, 0.15, 90, 0.1];
	public static var tipFrame:Array = [4,   6,    7, 		9, 		11,  	13, 	14,  15,  16,  17,   18, 19, 0,0,18];
	public static var tipLive:Array =  [100, 80,   110, 	60,		1000,	200, 	40,  80,  80,  50,   300,350,0,0,100];
	
	
	public static function getCostBuild(_tip:Number,m:Object):Number
	{
	var costArr:Array = [100, 75, 30, 100, 30, 250, 150, 500, 300, 400, 0, 1500,5,50,0,0,0]	
	return costArr[_tip]
	}
	
	public static function set money(value:Number):Void 
	{
		playGamer.money = value
		inst["mcMoney"].text = String(int(playGamer.money));
		inst["i1"].update()
		inst["i2"].update()
		inst["i3"].update()
		inst["i4"].update()
		inst["i5"].update()
		inst["i6"].update()
		if ((inst["i6"].tip==BuildT_BaseUB)&&(playGamer.BaseUboat)){inst["i6"].myenable=false}
		
	}
	public static function get money():Number { return  playGamer.money; }
	
	public function cGame() 
	{
		inst = this
		sky = this["mcSky"];
		cPartSys.init(sky)
		setBasicBuild();
		helpText = "cGame";
		firstFrame=true
		onEnterFrame =updateStart// updateGame
		cSovetnik.initBatl()
	}
	
	public static function setMonitor(tip:Number, o:Object) 
	{
		
		var mc:MovieClip = inst["monitorMC"];
		//if(tip<0){mc.gotoAndStop(o.tip + 13)}else{	mc.gotoAndStop(tip + 1)}
		if (tip < 0) { tip = o.tip + 12 }
		
		mc.gotoAndStop(tip + 1)
		mc["txt"].text = buildObjText[tip];
		mc["titlTxt"].text = buildObjTitle[tip];
		
		if (o == null) {
			if (tip<20){
				mc["bar"]._visible = false;
				mc["specMC"]._visible = false;
				mc["spTxt"]._visible = false;
			}else {
				mc["bar"]._visible = true;
				mc["bar"].numm = cSovetnik.getTimer(tip);
				if (cSovetnik.getTimer(tip) <= 99) {
					mc["specMC"]._visible = false;
					mc["spTxt"]._visible = false;
					specFunction = function() { }
					
				}else {
					mc["specMC"]._visible = true;
					mc["spTxt"]._visible = true;
					mc["spTxt"].text = "Activate";
					Selected_Sovet = tip;
					specFunction = function() {
						cSovetnik.effectSovetnik(cGame.Selected_Sovet)
						cGame.setMonitor(cGame.Selected_Sovet, null);
						}	
				}
				
				
				
				
				
			}
		}
		else 
		{
				
			mc["bar"]._visible = true;
			mc["bar"].numm = o.bar.numm
			mc["specMC"]._visible = false;
			mc["spTxt"]._visible = false;
			specFunction = function() { }
			if ((o.konsTip == cGame.BuildT_Vpp) && (o.state == 3)) 
			{
				mc["spTxt"].text="Build Heli"
				mc["specMC"]._visible = true;
				mc["spTxt"]._visible = true;
				specFunction = function() {	
					cGame.selectedTile.buildHeli()
					cGame.setMonitor(cGame.selectedTile.konsTip,cGame.selectedTile)
					}
			}
			if ((o.konsTip < 4) && (!o.AdvBuild) && (o.state == 2))
			{
				mc["spTxt"].text = "Upgrate to Adv $" + String(getCostBuild(tip) * 2);
				mc["specMC"]._visible = true;
				mc["spTxt"]._visible = true;
				specFunction = function() {	
					cGame.selectedTile.advBuildStart()
					cGame.setMonitor(cGame.selectedTile.konsTip,cGame.selectedTile)
					}
				
			}
			if (o.state == 4) {
				mc["spTxt"].text = "Buldoser" + String(getCostBuild(BuildT_Destroy));
				mc["specMC"]._visible = true;
				mc["spTxt"]._visible = true;
				specFunction = function() {	
					cGame.selectedTile.build(cGame.BuildT_Destroy);
					cGame.setMonitor(cGame.selectedTile.konsTip, cGame.selectedTile);
					}
				
				}
		}
		
		
	}
	
	public static  function specFunction(){}
	
	public function updateGame() {
		
		playCPU.money += (3 + playCPU.MoneyBank)
		cGame.money+=(3+playGamer.MoneyBank)
		playCPU.CPUBrain()
		cPartSys.update()
		cSovetnik.update()
		}
		private var firstFrame:Boolean
	public function updateStart() 
	{
		if (firstFrame){
		playCPU.init()
		playGamer.init()
		firstFrame = false
		setMonitor(BuildT_Base, null);
		selectToBuild=BuildT_Base
		}else 
		{
			selectToBuild=BuildT_Base
			if	(playGamer.BaseCount > 2) {
				onEnterFrame=updateGame
				}
		}
		
	}
	
	
	public static function SelectedIcon(t:Number) 
	{
	inst["i1"].selectedMC._visible = false
	inst["i2"].selectedMC._visible = false
	inst["i3"].selectedMC._visible = false
	inst["i4"].selectedMC._visible = false
	inst["i5"].selectedMC._visible = false
	inst["i6"].selectedMC._visible = false
	setMonitor(t, null);
	}
	
	
	public function setSoviet() 
	{
		inst["i1"].setTip(Sovet_Razvedka);
		inst["i2"].setTip(Sovet_Udar);
		inst["i3"].setTip(Sovet_AntiRadar ); 
		inst["i4"].setTip(Sovet_Remont );
		inst["i5"].setTip(Sovet_Sponsor);
		inst["i6"].setTip(Sovet_Kamuflag);
		//setDestroy()
		inst["i1"].myClic()
		
	}
	
	public function setDestroy() {
	inst["i1"].selectedMC._visible = false
	inst["i2"].selectedMC._visible = false
	inst["i3"].selectedMC._visible = false
	inst["i4"].selectedMC._visible = false
	inst["i5"].selectedMC._visible = false
	inst["i6"].selectedMC._visible = false
		setMonitor(12, null);
		
		
		selectToBuild=12}
	
	public function setBasicBuild()
	{
		
		inst["i1"].setTip(BuildT_Destroy);
		inst["i2"].setTip(BuildT_Lancher);
		inst["i3"].setTip(BuildT_PRO);
		inst["i4"].setTip(BuildT_Zenit);
		inst["i5"].setTip(BuildT_Vpp);
		inst["i6"].setTip(BuildT_MisUB);
		//setDestroy()
		inst["i1"].myClic()
	}
	public function setAdvBuild()
	{
		inst["i1"].setTip(BuildT_Radar)
		inst["i2"].setTip(BuildT_Money)
		inst["i3"].setTip(BuildT_Build)
		inst["i4"].setTip(BuildT_Fuel)
		inst["i5"].setTip(BuildT_SeaPlan)
		inst["i6"].setTip(BuildT_BaseUB)
		//setDestroy();
		inst["i1"].myClic()
	}

	
	public static function goHeli(st:cMapEl, tar:cMapEl) 
	{
		var t:Number = sky.getNextHighestDepth()
		var s:String="heli"
		//if (st.AdvBuild){s="heli2"}
		var m:Object = sky.attachMovie("heli", "h" + String(t), t)
		m.init(st, tar);
	}
	
	public static function fireMissel(st:cMapEl, tar:cMapEl) 
	{
		var t:Number = sky.getNextHighestDepth();
		var m:Object = sky.attachMovie("missel", "m" + String(t), t);
		m.setTar(st,tar)
	}
	public static function firePRO(st:cMapEl, tar:cMissel) 
	{
		var t:Number =sky.getNextHighestDepth()
		var m:Object = sky.attachMovie("misselPRO", "mPr" + String(t), t)
		m.setTar(st,tar)
	}
	public static function GameOver(f:Boolean):Void 
	{
		trace("GO")
		var nw:String=""
		if (f) { nw = "mcGOWin" } else { nw = "mcGOFail" }
		var mxc:MovieClip = inst.attachMovie(nw, "win", 9999999)
		mxc._x = 400
		mxc._y = 300
		
		for (var i in sky) {
			if (sky[i].tar.Enemy != f) {sky[i].Boom()}
			}
		
		inst.onEnterFrame = function() {cPartSys.update()}
	}

	public static function EndWindAnim():Void 
	{
		
		inst.onEnterFrame = function() { }
		cInterf.setState(cInterf.State_Rez)
	}

}