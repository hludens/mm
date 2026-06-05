import flash.geom.Point;
/**
 * ...
 * @author ...
 */
class cMap extends MovieClip
{
	public var money:Number
	public var Radar:Number
	public var MoneyBank:Number
	public var buildSpeed:Number
	public var HEbuild:Number
	
	public var PROmissCount:Number
	
	public var BaseUboat:Boolean
	
	public var DiffLevel:Number
	public var DiffLanc:Number
	public var DiffVPP:Number
	public var DiffPRO:Number
	public var DiffAA:Number
	public var DiffMoney:Number
	
	private var _BaseCount:Number
	
	public var timer:Number
	
	
	public var mapTArray:Array
	public var mapVArray:Array
	public var mapWidth:Number
	public var mapHeight:Number
	public var mapCountBE:Number
	
	
	public function cMap() 
	{
		if (_name == "enMap") { cGame.playCPU = this } else { cGame.playGamer = this }
		init()
	}
	public function init() {
		BaseUboat = false;
		DiffLevel = 3
		DiffLanc=5
		DiffVPP=3
		DiffPRO=7
		DiffAA=2
		DiffMoney=2
		PROmissCount=3
		mapCountBE = 0
		
		money = 100
		Radar = 0
		MoneyBank = 1
		buildSpeed = 5
		HEbuild=0
		timer = 0
		_BaseCount=0
		
		mapVArray = [];
		
		//0-3 tippochv /2-rok ||Hel 4-pro 5-zenit  6-proZen  /7 radar /8base/obj 9/allbuild
		mapTArray = [
		[0,0,1,1,1,1,0,0,0,0,0,0],
		[0,1,7,9,6,4,1,0,0,0,0,0],
		[0,2,4,4,2,3,6,1,0,1,1,0],
		[0,9,8,5,8,4,8,2,1,1,4,0],
		[0,6,2,4,6,1,6,6,9,5,6,0],
		[0,1,8,2,6,5,4,2,1,1,4,0],
		[0,0,5,4,9,2,4,1,1,1,0,0],
		[0,0,1,7,3,4,0,1,6,4,1,0],
		[0,0,1,9,3,6,0,4,8,3,1,0],
		[0,1,1,8,4,4,0,0,6,1,0,0],
		[0,0,2,4,6,0,0,0,1,0,0,0],
		[0,0,0,1,1,0,0,0,0,0,0,0]
		]
	//
	
		enableArr=[true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true,true]
	createMap()	
	money = 100
		
		
		}
	
	
	public var enableArr:Array
	public function enableBuild(n:Number)
	{
		enableArr[n]=true
	}
	
	public function DisableBuild(n:Number)
	{
		enableArr[n]=false
	}
	public function checkEnable(n:Number):Boolean 
	{
		return enableArr[n]
	}
	
	public function createMap() 
	{
		var vv:Array = [];
		var base:Array = [];
		mapVArray = [];
		mapWidth = mapTArray.length;
		mapHeight = mapTArray[1].length;
		mapCountBE=0
		for (var i:Number = 0; i <mapWidth ; i++) 
		{
			vv=[]
			var t:Array = mapTArray[i];
			for (var j:Number = 0; j <mapHeight; j++)
			{
				vv.push(0);
				var m:MovieClip=this.attachMovie("mapTail","el"+String(i)+"_"+String(j),this.getNextHighestDepth())
				m._x = 40 * i;
				m._y = 40 * j;
				m._xscale = 50;
				m._yscale = 50;
				m.mapX = i;
				m.mapY = j;
				if (t[j] < 4) { m.setType(t[j]) } else { m.setType(2) };
				if(t[j]!=0 || t[j]!=3){mapCountBE++}
				m.dopTip = t[j];
				if (_name == "enMap") {
					m.Enemy=true
					money=10000
					if ((t[j] == 2) && (random(15) < DiffLevel)) { if (random(10) > 3) { m.buildStartMap(0) } else { m.buildStartMap(3) } }
					if ((t[j] == 4) && (random(8) < DiffLevel)) {m.buildStartMap(cGame.BuildT_PRO) }
					if ((t[j] == 5) && (random(10) < DiffLevel)) { m.buildStartMap(cGame.BuildT_Zenit)}
					if ((t[j] == 6) && (random(10) < DiffLevel)) { if (random(10) > 5) { m.buildStartMap(1) } else { m.buildStartMap(2) }}
					if ((t[j] == 7) && (random(10) < DiffLevel)) { m.buildStartMap(cGame.BuildT_Radar) }
					if (t[j] == 8) { base.push(m) }
					
					}else 
					{
						if (t[j] == 4){m.buildStartMap(cGame.BuildT_PRO) }
						if (t[j] == 5) { m.buildStartMap(cGame.BuildT_Zenit) }
						if (t[j] == 7) { m.buildStartMap(cGame.BuildT_Radar) }
					}
			}
			mapVArray.push(vv);
		}
		if (_name == "enMap") 
		{
			base.splice(int(random(base.length)),1)[0].buildStartMap(cGame.BuildT_Base);
			base.splice(int(random(base.length)),1)[0].buildStartMap(cGame.BuildT_Base);
			base.splice(int(random(base.length)),1)[0].buildStartMap(cGame.BuildT_Base);
			if (random(10) < DiffLevel){base.splice(int(random(base.length)),1)[0].buildStartMap(cGame.BuildT_Build)}
			if (random(10) < DiffLevel){base.splice(int(random(base.length)),1)[0].buildStartMap(cGame.BuildT_Fuel)}
			if (random(10) < DiffLevel){base.splice(int(random(base.length)),1)[0].buildStartMap(cGame.BuildT_Money)}
		}
		money=0
	}
	
	public function fireAllMissel(tar:cMapEl)
	{
		var tempEl :cMapEl
		for (var i:Number = 0; i <=mapWidth ; i++) 
		{
		for (var j:Number = 0; j <=mapHeight ; j++) 
		{
			tempEl = getMapEl(i, j);
			if ((tempEl.state == cMapEl.state_SELECTED) && (tempEl.konsTip == cGame.BuildT_Lancher)) { tempEl.fire(tar) }
			if ((tempEl.state == cMapEl.state_SELECTED) && (tempEl.konsTip ==cGame.BuildT_MisUB)) { tempEl.fire(tar) }
			if ((tempEl.state == cMapEl.state_SELECTED) && (tempEl.konsTip == cGame.BuildT_Vpp)) {tempEl.StartHeli(tar)}
		}}
	}
	
	
	
	public function PROStart(mis:cMissel,t:Number)
	{
		var v:Number = Math.max(0, Radar / 5 + (70 - t) / 50)
		
		if ((random(10 + v*10) > 8)&&(mis.tarPRO<PROmissCount))
		{
			var xx:Number = 1
			if (t >70) { xx+=2 }
			if (t >50) { xx++ }
		//	if (t > 40) { xx++ }

			var minX:Number = Math.max( mis.tar.mapX - int(xx/2+0.5), 0)
			var minY:Number = Math.max( mis.tar.mapY - xx, 0)
			
			var maxX:Number = Math.min( mis.tar.mapX + int(xx/2+0.5), mis.tar._parent.mapWidth)
			var maxY:Number = Math.min( mis.tar.mapY + xx, mis.tar._parent.mapHeight)
			var tempEl:cMapEl;
			for (var i:Number = minX; i <=maxX ; i++) 
			{
				for (var j:Number = minY; j <=maxY ; j++) 
				{
					tempEl = mis.tar._parent.getMapEl(i, j);
					if ((tempEl.state == 2) && (tempEl.konsTip == cGame.BuildT_PRO) && (mis.tarPRO < PROmissCount)) {
						//trace("find PRO")
						if (random(10 + v*10) > 7) { 
							tempEl.firePRO(mis);
							mis.tarPRO++;
							return;
						}
					}
				}
			}
		}
	}
	public function AttakZenit(_hel:cHeli) 
	{
		var tempEl:cMapEl
		var p:Point = new Point(_hel._x, _hel._y);
		_hel._parent.localToGlobal(p)
		this.globalToLocal(p);
		var xx:Number = Math.round(p.x / 40);
		var yy:Number = Math.round(p.y / 40);
		if ((xx < 0) || (xx > mapWidth) || (yy < 0) || (yy > mapHeight)) { return;}
		for (var i:Number = xx-1; i <=xx+1 ; i++) 
		{
		for (var j:Number = yy-1; j <=yy+1 ; j++) 
		{
			tempEl=getMapEl(i, j);
			if (tempEl.konsTip == cGame.BuildT_Zenit) { tempEl.zenitFire(_hel) }
			if ((tempEl.konsTip == cGame.BuildT_Vpp)) {tempEl.Attak2Heli(_hel)}
		}
		}
		
	}
	
	
	private static var CPU_w_Pause:Number = 0
	private static var CPU_w_MissOne:Number = 1
	private static var CPU_w_Miss2PRO:Number = 2
	private static var CPU_w_KillBig:Number = 3
	private static var CPU_w_All2Sector:Number = 4
	private static var CPU_w_MissRandom:Number = 5
	private static var CPU_w_HeliOne:Number = 6
	private static var CPU_w_HeliAll2One:Number = 7
	private static var CPU_w_HeliAll2All:Number = 8
	private static var CPU_w_killBase:Number = 9;
	
	
	private var stateCPU_War:Number
	private var stateCPU_Eco:Number
	public function CPUBrain()//=================================================================================================
	{
	//State
	//eco -0-pausa   1- attak build 2 defens   3 -econom  >3 - otschet
	
	var countRok:Number = 0;
	var countReloadRok:Number = 0;
	var arrRokReady:Array = [];
	var arrSea:Array = [];
	var countVPP:Number = 0;
	var arrVPPReady:Array =[];
	var countPRO:Number = 0;
	var countZenit:Number = 0;
	var countVisibl:Number = 0;
	var countSuper:Number = 0;
	var tempEl:cMapEl
	var arrVar:Array = [0]
	
	var buildMapEl:Array=[]
	// учет и статистика :)
	for (var i:Number = 0; i <=mapWidth ; i++) 
	{
		for (var j:Number = 0; j <=mapHeight ; j++) 
		{
			tempEl = getMapEl(i, j);
			var vis:Number = 1 - mapVArray[i][j] / 2; // visible for enemy - cost/2
			if ((tempEl.tip == 2) && (tempEl.state == cMapEl.state_noUse)) { arrSea.push(tempEl) }
			if (tempEl.state == cMapEl.state_free) { buildMapEl.push(tempEl) }
			if ((tempEl.state == cMapEl.state_destroy) && (random(10) > 7)) {tempEl.build(cGame.BuildT_Destroy) }
			if (tempEl.konsTip == 0) //lancer
			{
				countRok += vis;
				if (tempEl.state == cMapEl.state_ready) {
					arrVar.push(1,5)
					arrRokReady.push(tempEl)};
				if ((tempEl.state == cMapEl.state_reload) && (tempEl.bar.numm > 80)) {
					arrVar.push(0);
					countReloadRok+=vis}
			}
			if (tempEl.konsTip == 1) { countPRO+=vis };
			if (tempEl.konsTip == 2) { countZenit+=vis };
			if (tempEl.konsTip == 3) //VVP
			{
				countVPP++;
				if (tempEl.state == cMapEl.state_ready) { 
					arrVar.push(6,7)
					arrVPPReady.push(tempEl) 
				}else {
					if((cGame.getCostBuild(12,this)*1.5<money)&& (random(10) > 7)){tempEl.buildHeli()}
					};
			}
			if (tempEl.konsTip >=6) { countSuper+=vis }; 
		}
	}
	
	//build
	if ((buildMapEl.length < 2) && (arrSea.length < 2)) { stateCPU_Eco = 100};
	if (stateCPU_Eco > 0) 
	{
		stateCPU_Eco-- 
	}
	else
	{
		var a:Array = [0, 0, 1, 2, 3,  7, 8, 9];
		if (Radar < DiffLevel + 1) { a.push(6) };
		if (countRok < DiffLevel) { a.push(0,0) }; //lancer
		if (countRok < DiffLanc + DiffLevel / 2) { a.push(0, 5) };
		if (countPRO < DiffLevel*2) { a.push(1,1) }; //PRO
		if (countPRO < DiffPRO + DiffLevel) { a.push(1) };
		
		if (countZenit < DiffLevel*2) { a.push(2,2) }; //AAGun
		if (countZenit < DiffAA + DiffLevel) { a.push(2) };
		if (countVPP < DiffLevel/2) { a.push(3) }; //VPP
		if (countVPP < DiffVPP + DiffLevel / 2) { a.push(3) };
		
		if (MoneyBank < DiffMoney+DiffLevel/3) { a.push(7) }
		if (HEbuild < Math.min(5, DiffLevel / 3 + DiffLanc / 3)) { a.push(9) }
		if (buildMapEl.length < 4) { a.push(4, 4, 5) }
		if (money > cGame.getCostBuild(11, this)) {	a.push(6, 6, 7, 8, 9, 5)}
		

		var tstr:Number = a[int(random(a.length))];
		if ((BaseCount < 3) && (!BaseUboat)) {tstr=11}
		
		if (money < cGame.getCostBuild(tstr, this)) 
		{
			//Если нехватает денег -ждем
			stateCPU_Eco = (cGame.getCostBuild(tstr, this) - money) / (3 + MoneyBank) + 1 
			//trace("gdem " + tstr +" "+ stateCPU_Eco);
		} 
		else
		{
			
			a = ["_92", "_946", "_956", "_92", "_1", "_1", "_789", "_89", "_98", "_98","0", "_1"];
			var search:String = a[tstr];
					
			var arrToBuild:Array = []
			if (search == "_1") 
			{
				//trace("Build SEA "+tstr)
				if (arrSea.length > 1) { 
					arrSea[int(random(arrSea.length))].build(tstr) 
				} else {
					if (tstr == 11) 
					{
						arrSea=[]
						for (var i:Number = 0; i <=mapWidth ; i++) {
						for (var j:Number = 0; j <=mapHeight ; j++) 
						{
							tempEl = getMapEl(i, j);
							if (tempEl.tip==2){arrSea.push(tempEl)}
						}}
						tstr = int(random(arrSea.length));
						arrSea[tstr].build(cGame.BuildT_Destroy);
						arrSea[tstr].build(11);
					}
					
				}
			}else {
				//ищем места гаде можно построить выбранный элемент.
				for (var i:Number = 0; i < buildMapEl.length ; i++) {
					if (search.lastIndexOf(String(buildMapEl[i].dopTip)) >= 0) { arrToBuild.push(buildMapEl[i]) }
				}
				if (arrToBuild.length > 0) 
				{
					arrToBuild[int(random(arrToBuild.length))].build(tstr) 
				} else {
					if (buildMapEl.length > 0)
					{
						//если есть где строится выбираем случайную клетку и строим там то что можно
						var RsQ:Number = int(random(buildMapEl.length))
						//0-3 tippochv /2-rok ||Hel 4-pro 5-zenit  6-proZen  /7 radar /8base/obj 9/allbuild
						a = [0, 0, 0, 0, 1, 2, 1, 6, 9, 9];
						tstr = a[buildMapEl[RsQ].dopTip]
						if (tstr == 9) { tstr = int(random(4) + 6) }
						buildMapEl[RsQ].build(tstr)
					}
				}
			}
		}
	}//end if build
	
	if (stateCPU_War > 0) 
	{ stateCPU_War-- 
	} else {
		
		
	
		//attack
						//    0L  1P 2Z 3V  4S 5U  6R  7$  8B  9H  10B  11UB 12  13
		var arrPc:Array = [0, 10, 5, 5, 20, 1, 15, 15, 25, 20, 25, 100, 100, -1, 1, 2, 0];
		if (countReloadRok > arrRokReady.length) { arrVar.push(0, 0, 0) }
		if (cGame.playGamer.Radar > 3) 
		{ 
			arrPc[7] += 60;
			arrVar.push(3, 3, 6, 6, 7, 7) 
		}
		
		if (arrRokReady.length > 5) {
			//trace("MNOGO ROKET")
			arrVar.push(4, 2, 3) 
			if (cGame.playGamer.MoneyBank + cGame.playGamer.buildSpeed + cGame.playGamer.Radar > 6) { arrVar.push(3, 3, 3, 3,6,6,6,9) }
			if (arrRokReady.length > 8) {arrVar.push(2,2,2,3,3,3,4,4,4)}
		}else { arrVar.push(0, 0,1,1,1, 5, 5, 5) }
		if (arrVPPReady.length > 3) 
		{
			arrVar.push(6,6,7, 7, 7, 7, 8, 8, 8, 8)
			if (cGame.playGamer.MoneyBank + cGame.playGamer.buildSpeed + cGame.playGamer.Radar > 6){arrVar.push(7, 7, 7, 7, 8, 8, 8, 8)}
		}
		//if no roket and Heli
		var mapVis:Number = 0;
		var BaseDetect:Boolean=false
		countPRO = 0;
		countSuper = 0;
		trace("mv="+mapVis)
//===============================================================================================
//analiz vraga!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
		for (var i:Number = 0; i <cGame.playGamer.mapWidth ; i++) 
		{
			for (var j:Number = 0; j <cGame.playGamer.mapHeight ; j++) 
			{
				mapVis += cGame.playGamer.mapVArray[i][j];
				
				tempEl = cGame.playGamer.getMapEl(i, j);
				if (tempEl.getBuild4CPU() == cGame.BuildT_PRO) { 
					arrPc[2] += 2;
					arrVar.push(6);
					countPRO++ }
				if (tempEl.getBuild4CPU() > 5 ) { 
					countSuper++;
					arrPc[tempEl.getBuild4CPU()+1] += DiffLevel*2;
					arrVar.push(3, 7, 9);
					if (tempEl.getBuild4CPU() == cGame.BuildT_BaseUB) { BaseDetect = true }
					if (tempEl.getBuild4CPU() == cGame.BuildT_Base) { BaseDetect = true }
				}
			}
		};
		trace("mv="+mapVis)
		var az:Array = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
		if (mapVis < cGame.playGamer.mapCountBE / 3 * 2) { 
			arrVar.push(1, 1, 1, 1, 2, 2, 2, 2, 5, 5) 
			} else {
			if (countPRO>4+random(10)){arrVar.push(3,3,3,4,6,6,6)}else{arrVar.push(3,4,7,8,3,4)}
			}
		if (countSuper > 2) 
		{
			az[1] = 3;
			az[2] = 4;
			az[6] = 7; 
			if (arrRokReady.length > 3) { az[1] = 9 }
		}
		if (BaseDetect) {
			arrVar.push(9, 9)
			az[7] = 9;
			az[3] = 9;
			az[4] = 9;
			az[8] = 9;
			if (arrRokReady.length > 3) { az[1] = 9 }else{az[1] = 0}
			if (arrVPPReady.length > 4) { az[6] = 9 } else { az[6] = 0 }
			
			}
		if (arrRokReady.length == 0) 
		{
			az[1] = 0;
			az[2] = 0;
			az[3] = 0;
			az[4] = 0;
			az[5] = 0;
			az[9] = 0;
		}else if (arrRokReady.length < 3) 
		{	
			az[2] = 1;
			az[3] = 0;
			az[4] = 5;
			az[9] = 8;
		};
		
		if (arrVPPReady.length == 0) {
			az[6] = 0;
			az[7] = 0;
			az[8] = 0;
			az[9] = 0;
		} else  if (arrVPPReady.length < 3) {
			az[7] = 6;
			az[8] = 0;
			az[9] = 0;
		};
			//for (var i:Number = 0; i < arrVar.length; i++) { if (arrVar[i] > 5) { arrVar[i] = 0 }}}
		for (var i:Number = 0; i < arrVar.length; i++) { 
			arrVar[i] = az[arrVar[i]]; 
			arrVar[i] = az[arrVar[i]];
			}
		tempEl = cGame.playGamer.AnalizMap(1, 1, mapWidth - 1, mapHeight - 1, arrPc);
	//return;
		stateCPU_War = arrVar[int(random(arrVar.length))];
		trace("ATACK!!!! " + stateCPU_War + "  rok= " + arrRokReady.length + " v=" + arrVPPReady.length + " mV " + mapVis + "/" + cGame.playGamer.mapCountBE );
		switch (stateCPU_War) 
		{
			case 0: //pausa	
			//trace("pausa"+arrVar)
				stateCPU_War = 50
				return;
			case 1: // 1 lancher
				arrPc=arrPlus(arrPc,[0, 0, -20, 0, 0, 0, 0, 0, -20, -20, -20, -100,-100, 0, 200, 300, 0])
				tempEl = cGame.playGamer.AnalizMap(1, 1, mapWidth - 1,mapHeight - 1, arrPc)
				arrRokReady[int(random(arrRokReady.length))].fire(tempEl)
				if (arrRokReady.length > 3 + DiffLevel) { arrRokReady[int(random(arrRokReady.length))].fire(tempEl) };
				trace("attak to" + tempEl + " "+tempEl.mapX+"_"+tempEl.mapY+" t="+tempEl.temp);
				stateCPU_War = 40
				return;
			case 2: //mass razvedka
							     //    0L    1P   2Z 3V  4S 5U 6R  7$   8B   9H   10B 11UB 12  13
				arrPc = arrPlus(arrPc, [0, -10, -10, -10, 0, 0, 0, -50, -30, -30, -30, -50, -50, -20, 200, 300, -5])
				for (var i:Number = 0; i < arrRokReady.length ; i++) {
					if (random(10) < DiffLanc+3) {
						var xxx:Number = int(random(mapWidth - 6) + 3) 
						var yyy:Number = int(random(mapHeight - 6) + 3)
						tempEl = cGame.playGamer.AnalizMap(xxx - 2, yyy - 2, xxx + 2, yyy + 2, arrPc);
						trace("attak to" + tempEl + " "+tempEl.mapX+"_"+tempEl.mapY+" t="+tempEl.temp);
						arrRokReady[i].fire(tempEl)
					}
				};
				stateCPU_War = 50
				return;
			case 3: //mass attack Kill Big Tar
							     //    0L  1P 2Z 3V 4S 5U 6R  7$  8B  9H   10B 11UB 12  13
				arrPc=arrPlus(arrPc,[0, 0, -5, 0,30, 0, 0, 50, 50, 50, 50, -20,-20, -20, -20, -20, -5])
				tempEl = cGame.playGamer.AnalizMap(1, 1, mapWidth - 1, mapHeight - 1, arrPc)
				for (var i:Number = 0; i < arrRokReady.length ; i++) { if (random(10) < DiffLanc+3) { arrRokReady[i].fire(tempEl) }}
				trace("attak to" + tempEl + " "+tempEl.mapX+"_"+tempEl.mapY+" t="+tempEl.temp);
				stateCPU_War = 50
				return;
			case 4: //mass attack  in 3 sect
				var tempEl2:cMapEl;	
				tempEl = cGame.playGamer.AnalizMap(1, 1, mapWidth / 2, mapHeight - 1, arrPc);;
				for (var i:Number = 0; i < arrRokReady.length ; i++) { if (random(10) > 5) { arrRokReady[i].fire(tempEl) }};
				trace("attak to" + tempEl + " "+tempEl.mapX+"_"+tempEl.mapY+" t="+tempEl.temp);
				arrPc[2] += 15;
				tempEl = cGame.playGamer.AnalizMap(mapWidth / 2 - 1, 1, mapWidth - 1, mapHeight - 1, arrPc)
				trace("attak to" + tempEl + " "+tempEl.mapX+"_"+tempEl.mapY+" t="+tempEl.temp);
				arrPc[2] = 0;
				arrPc[7] += 50;
				arrPc[8] += 50;
				arrPc[9] += 50;
				tempEl2 = cGame.playGamer.AnalizMap(6, 6, mapWidth - 6, mapHeight - 6, arrPc);
				for (var i:Number = 0; i < arrRokReady.length ; i++) {
					if (random(10) > 5) { arrRokReady[i].fire(tempEl)}else{arrRokReady[i].fire(tempEl2)} 
				}
				stateCPU_War = 50
				return
			case 5: 
			//random
				tempEl=cGame.playGamer.getMapEl(int(random(mapWidth - 2) + 1), int(random(mapHeight- 2) + 1))
				arrRokReady[int(random(arrRokReady.length))].fire(tempEl)
				trace("attak to" + tempEl + " "+tempEl.mapX+"_"+tempEl.mapY+" t="+tempEl.temp);
				stateCPU_War = 40
				return;
			case 6: 
				//antiPRO Heli
				arrPc=[0, 10, 50, -10,-10, 0, 10, 50, 20, 10, 30, 10,10, 0, 0, 0, 0]
				tempEl=cGame.playGamer.AnalizMap(1, 1, mapWidth - 1, mapHeight - 1, arrPc)
				arrVPPReady[int(random(arrVPPReady.length))].StartHeli(tempEl);
				if (arrVPPReady.length > DiffVPP) { arrVPPReady[int(random(arrVPPReady.length))].StartHeli(tempEl) };
				trace("attak to" + tempEl + " "+tempEl.mapX+"_"+tempEl.mapY+" t="+tempEl.temp);
				stateCPU_War = 40
				return;
			case 7: 
			//All Attac Heli
								  //    0L  1P   2Z  3V   4S 5U   6R  7$  8B  9H   10B 11UB 12  13
				arrPc=arrPlus(arrPc,[0, 10, 20, -20,-20, -10, 30, 50, 50, 50, 50, 120, 120, 0, -10, -10,0  ])
				tempEl = cGame.playGamer.AnalizMap(1, 1, mapWidth - 1, mapHeight - 1, arrPc)
				for (var i:Number = 0; i < arrVPPReady.length ; i++) {
					arrVPPReady[i].StartHeli(tempEl);
				};
				trace("attak to" + tempEl + " "+tempEl.mapX+"_"+tempEl.mapY+" t="+tempEl.temp);
				stateCPU_War = 40
				return;
			case 8: 
			//All Attac to  all target Heli
				arrPc=[0, 30, 40, -10,-10, 0, 10, 50, 50, 50, 50, 100,100, 0, 0, 0, 0]
				
				for (var i:Number = 0; i < arrVPPReady.length ; i++) {
					var xxx:Number = int(random(mapWidth - 6) + 3) 
					var yyy:Number = int(random(mapHeight - 6) + 3)
					tempEl = cGame.playGamer.AnalizMap(xxx - 2, yyy - 2, xxx + 2, yyy + 2, arrPc);
					trace("attak to" + tempEl + " "+tempEl.mapX+"_"+tempEl.mapY+" t="+tempEl.temp);
					arrVPPReady[i].StartHeli(tempEl);
				};
				stateCPU_War = 40
			return;
			case 9:
			 //kill base
			 arrPc=[0, 30, 40, -10,-10, 0, 10, 50, 50, 50, 50, 1000,1000, 0, 0, 0, 0]
			 tempEl = cGame.playGamer.AnalizMap(1, 1, mapWidth - 1, mapHeight - 1, arrPc);
				for (var i:Number = 0; i < arrRokReady.length ; i++) { arrRokReady[i].fire(tempEl) };
			 	for (var i:Number = 0; i < arrVPPReady.length ; i++) { arrVPPReady[i].StartHeli(tempEl) };
			trace("attak to" + tempEl + " "+tempEl.mapX+"_"+tempEl.mapY+" t="+tempEl.temp);
			 stateCPU_War = 40
			return
		}
			
			
	}
	}
	public function arrPlus(a1:Array, a2:Array):Array 
	{
		for (var i:Number = 0; i < Math.min(a1.length,a2.length); i++){a1[i]+=a2[i]}
		return a1;
	}
	
	public function analizTar(tar:cMapEl, r:Number,arrPr:Array):cMapEl 
	{
	if (arrPr == null) { arrPr = [ 0, 30, 40, 5, 15, 1, 40, 35, 55, 35, 45, 100, 100, 0, 0, 0, 0] }
		var tempEl :cMapEl
		var tempElMax :cMapEl = tar
		tempElMax.temp = 0;
		for (var i:Number = Math.max(0,tar.mapX-r); i <=Math.min(mapWidth,tar.mapX+r) ; i++) 
		{
			for (var j:Number = Math.max(0,tar.mapY-r); j <=Math.min(mapHeight,tar.mapY+r) ; j++) 
			{
				tempEl = getMapEl(i, j);
				tempEl.temp = 	arrPr[tempEl.konsTip + 1];//arrPr[tempEl.tip + 12] 
				if (tempEl.state == 1) { tempEl.temp *= 2 };
				tempEl.setVis();
				if (tempEl.temp>tempElMax.temp){tempElMax=tempEl}
			}
		}
		if (tempElMax.temp <= 0) {
			tempElMax = AnalizMap(1, 1, mapWidth - 1, mapHeight - 1, arrPr)
			trace("no Target "+tempElMax+" tip="+tempElMax.konsTip+" "+tempElMax.mapX)
			}
	return tempElMax;
	//return	AnalizMap(Math.max(1,tar.mapX-r),Math.max(1,tar.mapY-r),Math.min(mapTArray.length-1,tar.mapX+r),Math.min(mapTArray.length-1,tar.mapY+r),arrPr)
	}
	
	
	public function AnalizMap(x1:Number,y1:Number,x2:Number,y2:Number,arrPr:Array):cMapEl 
	{
		//0-nichego ne postroeno 1-11 - stroeniya  12- tip pochvy
		if (arrPr==null){arrPr=[-5,10,5,5,20,1,15,15,25,20,25,100,100,-1,1,2,0]}
		var tempEl :cMapEl
		var map_:Array = []
		
		var map1:Array = []
		var t:Number=0
		for (var i:Number = x1-1; i <x2+1 ; i++) 
		{
			map_=[]
			for (var j:Number = y1-1; j <y2+1 ; j++) 
			{
				tempEl = getMapEl(i, j);
				t = arrPr[tempEl.tip + 12];
				if (mapVArray[i][j] == 1) 
				{	
					t = arrPr[tempEl.konsTip + 1]
					if (tempEl.state == 1) { t *= 2 };
				}
				map_.push(t);
				tempEl.temp=t
			}
			map1.push(map_)
		}
		
		
		for (var i:Number = x1; i <=x2; i++) 
		{
			for (var j:Number = y1 ; j <= y2; j++) 
			{ 
				t = map1[i - 1][j - 1] + map1[i - 1][j] + map1[i - 1][j + 1] + map1[i][j - 1] + map1[i][j] + map1[i][j] + map1[i][j + 1] + map1[i + 1][j - 1] + map1[i + 1][j] + map1[i + 1][j + 1];
				if ((t == tempEl.temp) && (random(100) > 70)) {
					tempEl = getMapEl(i, j);
					tempEl.temp = t;
					}
				if (t > tempEl.temp) {
					tempEl = getMapEl(i, j);
					tempEl.temp = t;
				}
				
			}
		}
		
		return tempEl
	}
	
	
	
	
	
	
	
	
	
	
		public function get BaseCount():Number { return _BaseCount; }
		public function set BaseCount(value:Number):Void 
		{
			_BaseCount = value
			if (_BaseCount<=0){cGame.GameOver(_name=="enMap")}
		}
		
		public function getMapEl(x:Number, y:Number):cMapEl {return this["el"+String(x)+"_"+String(y)]}
		public function setDemage(x:Number, y:Number, d:Number) {
			
			var minX:Number = Math.max( x - 1, 0)
			var minY:Number = Math.max( y - 1, 0)
			
			var maxX:Number = Math.min( x + 1, mapTArray.length)
			var maxY:Number = Math.min( y + 1, mapTArray[0].length)
			for (var i:Number = minX; i <=maxX ; i++) 
			{
				for (var j:Number = minY; j <=maxY ; j++) 
				{
				getMapEl(i, j).demage(random(d / 2) + (3 - Math.abs(x - i) - Math.abs(x - i)) * (d / 4))
				}
			}
			
		}
		
		public function getSpeedBuild():Number 	{ return 0.1 + buildSpeed / 10;	};
		public function getSpeedReload():Number { return 0.1 + HEbuild / 10;	};
		public function getSpeedReloadPRO():Number { return 0.5	+HEbuild / 10;	};
		public function getSpeedBuildHeli():Number { return 0.1	+buildSpeed / 10;};
}