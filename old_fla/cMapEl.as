import flash.geom.Point;

/**
 * ...
 * @author ...
 */
class cMapEl extends MovieClip
{
	public var bar:CBar
	public var Kons:MovieClip
	public var sel:MovieClip
	
	public var konstSpeed:Number
	public var tip:Number
	public var dopTip:Number
	public var konsTip:Number
	public var state:Number
	
	public var mapX:Number
	public var mapY:Number
	
	public var Live:Number
	public var temp:Number	
	public var  globalPoint:Point
	private var  TempGlobalPoint:Point
	public var AdvBuild:Boolean
	public var Enemy:Boolean;

	public static var  state_noUse:Number = -1
	public static var  state_free:Number = 0
	public static var  state_build:Number = 1
	public static var  state_ready:Number = 2
	public static var  state_reload:Number = 3
	public static var  state_destroy:Number = 4
	public static var  state_SELECTED:Number = 5
	
	
	
	
	public function cMapEl() 
	{
		AdvBuild = false;
		Enemy = false;
		bar = this["bar_mc"];
		Kons = this["constr_mc"];
		
		sel=this["selMc"]
		Kons.gotoAndStop(1)
		
		bar._visible = false;
		tip = 1
		konsTip = -1
		state = state_noUse
		sel._visible = false
		temp = 0
		
		Kons["mcFireZen"]._visible = false
		Kons["mcUp"]._visible = false;
		
	}
	
	public function fire(tar:cMapEl) {
		if (tar == null) { return; }
		if ((state == state_ready)|| (state == state_SELECTED))  {
			selected=false
			state = state_reload
			setKonsIcon(cGame.tipFrame[konsTip] - 1)
			bar.init(100);
			konstSpeed=0.1+_parent.HEbuild/12
			onEnterFrame = function() {
				this.bar.numm += this.konstSpeed
				if (this.bar.numm >= 100 ) {this.endBuild()	}
			}
			if (!Enemy){bar._visible = true}
			maskingPoint()
			cGame.fireMissel(this, tar)
			if (AdvBuild) 
			{
				AdvBuild = false;
				cGame.fireMissel(this, tar)
				AdvBuild = true;
			}
			globalPoint = TempGlobalPoint.clone();
		}
	}
	
	
	
	public function StartHeli(tar:cMapEl) {
		if (tar == null) { return; }
	if ((state == state_ready)|| (state == state_SELECTED)) {
			selected=false
			state = state_reload;
			setKonsIcon(cGame.tipFrame[konsTip] - 1)
			maskingPoint()
			cGame.goHeli(this, tar);
			globalPoint = TempGlobalPoint.clone();
		}
	}
	public function Attak2Heli(tar:cHeli) 
	{
		if (tar == null) { return; }
		if ((state == state_ready) || (state == state_SELECTED)) {
			selected=false
			state = state_reload;
			setKonsIcon(cGame.tipFrame[konsTip] - 1)
			setVis();
			var t:Number = cGame.sky.getNextHighestDepth()
			var s:String="heli"
		//if (st.AdvBuild){s="heli2"}
			var m:Object = cGame.sky.attachMovie(s, "h" + String(t), t)
			m.init2(this,tar)
			
		
			
			
		}
		
	}
	public function maskingPoint() 
	{
		
		if ((!getVis())&&Enemy) 
		{
		globalPoint= _parent.getMapEl(Math.max(0,int(mapX+random(5)-4)),Math.max(int(mapY+random(5)-4),0)).globalPoint.clone()
		}
	}
	
	
	public function buildHeli() 
	{
		if (konsTip != cGame.BuildT_Vpp) { return; }
		if (state != state_reload) { return; }
		if (_parent.money >= cGame.getCostBuild(cGame.BuildT_Heli,_parent)) { _parent.money -= cGame.getCostBuild(cGame.BuildT_Heli,_parent)} else { return; };
		selected=false
		state = state_build;
		bar.init(100);
		konstSpeed=0.1+_parent.buildSpeed/20
			onEnterFrame = function() {
				this.bar.numm += this.konstSpeed
				if (this.bar.numm >= 100 ) {this.endBuild()	}
			}
			if(!Enemy){bar._visible = true}
	}
	public function firePRO(tar:cMissel) {
		if (tar == null) { return; }
		if ((state == state_ready)|| (state == state_SELECTED)) {
			setVis()
			selected=false
			state = state_reload
			setKonsIcon(cGame.tipFrame[konsTip] - 1)
			bar.init(100);
			konstSpeed=0.4+_parent.HEbuild/5
			onEnterFrame = function() {
				this.bar.numm += this.konstSpeed
				if (this.bar.numm >= 100 ) {this.endBuild()	}
			}
			if (!Enemy){bar._visible = true}
			cGame.firePRO(this, tar)
			if (AdvBuild) {
				AdvBuild = false;
				cGame.firePRO(this, tar);
				AdvBuild = true;
				}
		}
	}
	public function zenitFire(tar:cHeli) 
	{
		//trace("zenit "+state+" tar "+tar._name)	
		if (tar == null) { return; }
		if (state == state_ready) {
			var d:Number = 95;
			if (AdvBuild){d+=20}
			if ((Math.abs(tar._x - globalPoint.x)<d)  &&(Math.abs(tar._y - globalPoint.y) < d/2)) 
			{
				//trace("zenAtak "+tar._name+" zzz--"+this._name)
				Kons["mcFireZen"]._visible = true;
				Kons["mcFireZen"].gotoAndPlay(1);
				tar.setDemage(2, this)
				if (AdvBuild){tar.setDemage(2, this)}
				setVis();
				state = state_reload;
			}
		}else if (state==state_reload){state = state_ready}
	}
	
	
	
	
	
	
	
	
	
	
	
	
	
	private var timerDBL:Number	
	public function myClic() 
	{
		
		if (getTimer() - timerDBL < 300) {
			if (state == state_destroy) { 
				build(cGame.BuildT_Destroy)
				timerDBL = getTimer();
				return;
			}
			if ((state == state_reload)&&(konsTip==cGame.BuildT_Vpp)) {
				buildHeli();
				timerDBL = getTimer();
				return;
				}
		}
		timerDBL = getTimer();
	if (Enemy)
	{
		trace(konsTip+" "+state+" v="+getVis())
		//cHeli.tempIns.setTar(this)
		if (getVis()) { cGame.setMonitor(this.konsTip, null ) }
		if (cGame.selectToBuild == cGame.Sovet_Razvedka) {
			setVis();
			cGame.selectToBuild = 0
			return;
			}
		if (cGame.selectToBuild == cGame.Sovet_Udar) {
			demage(1000);
			cGame.selectToBuild = 0;
			return;
			}
		
		cGame.playGamer.fireAllMissel(this);
	}else {
		
		
		trace("tip="+konsTip + " state=" + state + " xy=" +mapX+"_"+mapY+" t="+temp+" v="+getVis())
		if (konsTip == cGame.BuildT_Zenit) { if (state == state_reload) { state = state_ready }}
		
		cGame.selectedTile = this;
		cGame.setMonitor(this.konsTip, this );
		switch 	(state) {
			case state_noUse:
				if ((cGame.selectToBuild == cGame.BuildT_BaseUB) || (cGame.selectToBuild == cGame.BuildT_MisUB) || (cGame.selectToBuild == cGame.BuildT_SeaPlan))
				{
					if(tip==2){build(cGame.selectToBuild)}
				}
				break
			case state_free:
				build(cGame.selectToBuild)
				break
			case state_SELECTED:
				selected=false
				state = state_ready
				break
			case state_ready:
				if ((konsTip==cGame.BuildT_MisUB)||(konsTip==cGame.BuildT_Vpp)||(konsTip==cGame.BuildT_Lancher)){
					selected=true
				}
				break
			}
		if (cGame.selectToBuild==cGame.BuildT_Destroy){build(cGame.BuildT_Destroy)}
		

	}
	}
	public function demage(v:Number) 
	{
		setVis()
		if ((tip == 1) || (tip == 4)) { return; };
		if (konsTip < 0) { return; };
		Live-= v;
		if (Live <= 0) {
			_parent.stateCPU_Eco = 0;
			_parent.stateCPU_War = 0
			AdvBuild = false
			Kons["mcUp"]._visible = false;
			if (konsTip == cGame.BuildT_BaseUB) {_parent.BaseUboat=false}
			sel._visible = false;
			bar._visible = false;
			var tt:Number = cGame.sky.getNextHighestDepth()
			var bbb:MovieClip = cGame.sky.attachMovie("boomMiss", "rboom" + tt, tt);	
			bbb._x = globalPoint.x//this._x;
			bbb._y = globalPoint.y//this._y;
			if (cGame.selectedTile == this) {
				cGame.selectedTile = null
				cGame.setMonitor(30,null)
				}
			
			onEnterFrame=function(){}
			if ((state >= 2) && (state != 4)) {
				if (konsTip == cGame.BuildT_Radar) { _parent.Radar-- }
				if (konsTip == cGame.BuildT_Money) { _parent.MoneyBank-- }
				if (konsTip == cGame.BuildT_Build) { _parent.buildSpeed-- }
				if (konsTip == cGame.BuildT_Fuel) { 
					state = state_destroy;
					konsTip=-1
					_parent.HEbuild-- 
					_parent.setDemage(mapX, mapY, 50);
					}
				if (konsTip == cGame.BuildT_BaseUB) {_parent.BaseCount-- }
				if (konsTip == cGame.BuildT_Base) { _parent.BaseCount-- }
				
			}
			
			konsTip = -1
			if (tip == 2) {
				state = state_noUse;
				konsIconNum=1
				Kons.gotoAndStop(1);
			}else{
				state = state_destroy;
				konsIconNum=20
				Kons.gotoAndStop(20);
			}
		}else {
			if ( state == state_ready ) { bar.numm = Live };
			if ((konsTip == cGame.BuildT_BaseUB) || (konsTip == cGame.BuildT_MisUB)) {
				var tar:cMapEl
				       if (_parent.getMapEl(mapX+1, mapY).freeSea()){ tar = _parent.getMapEl(mapX + 1, mapY) 
				} else if(_parent.getMapEl(mapX-1, mapY).freeSea()) { tar = _parent.getMapEl(mapX - 1, mapY) 
				} else if(_parent.getMapEl(mapX, mapY+1).freeSea()) { tar = _parent.getMapEl(mapX, mapY + 1) 
				} else if(_parent.getMapEl(mapX, mapY-1).freeSea()) { tar = _parent.getMapEl(mapX, mapY - 1) 
				}else { return;}
				tar.konsTip = konsTip;
				tar.Live = Live;
				tar.state = state;
				if (state != state_ready) {
					tar.onEnterFrame=onEnterFrame
					tar.bar.numm = this.bar.numm;
					tar.bar._visible = this.bar._visible
					this.bar._visible = false;
					}
				tar.setKonsIcon(cGame.tipFrame[konsTip]);
				_parent.mapVArray[tar.mapX][tar.mapY] = 0;
				state = state_noUse;
				Live = 0;
				konsTip=-1
				konsIconNum = 1;
				Kons.gotoAndStop(1);
				}
			}
	}
	
	private function freeSea():Boolean {
		return (tip == 2) && (state == state_noUse);
		}
	
	private var konsIconNum:Number
	public function setKonsIcon(n:Number) {
		konsIconNum=n
		if (Enemy) {
				bar._visible = false
				sel._visible=false
				if (getVis()) {	Kons["mcUp"]._visible = AdvBuild;}
			} else {
				Kons._visible = true;
				Kons["mcUp"]._visible = AdvBuild;
				Kons.gotoAndStop(n);
			}
		
		}
	
	public function setType(n:Number) 
	{
		this.gotoAndStop(n+1)
		state = state_noUse;
		AdvBuild = false;
		Kons["mcUp"]._visible = false;
		if (n == 2) { state = state_free }
		tip = n+1
		globalPoint = new Point(_x, _y);
		TempGlobalPoint=new Point(_x, _y);
		_parent.localToGlobal(globalPoint);
		cGame.sky.globalToLocal(globalPoint)
		TempGlobalPoint=globalPoint.clone()
	}
	public function setVis() 
	{
		_parent.mapVArray[mapX][mapY] = 1;
		Kons.gotoAndStop(konsIconNum);
		Kons._visible = true
		Kons["mcUp"]._visible = AdvBuild;
	}
	
	public function getVis():Boolean 
	{
		return (_parent.mapVArray[mapX][mapY] == 1);
	}
	
	public function getBuild4CPU():Number
	{
		var tt:Number = -1
		if (getVis()) {
			tt = konsTip 
			if (konsTip==cGame.BuildT_Kamuflag){tt=cGame.BuildT_Base}
		}
		
	return	tt
	}
	
	
	
	public function buildStartMap(t:Number):Void 
	{
		sel._visible = false;
		bar._visible = false;
		Kons._visible = !Enemy;
		
		AdvBuild=false
		konsTip = t;
		konsIconNum=t
		konstSpeed = cGame.tipSpeed[t]
		if (konsTip == cGame.BuildT_BaseUB){_parent.BaseUboat=true}
		this.endBuild()
	}
	public function advBuildStart() 
	{
		if (state < 2) { return; }
		sel._visible = false;
		if (_parent.money >= cGame.getCostBuild(konsTip, _parent ) * 2) { _parent.money -= cGame.getCostBuild(konsTip, _parent ) * 2 } else { return; };
		AdvBuild = true
		setKonsIcon(2)
		
		konstSpeed = cGame.tipSpeed[konsTip]
		bar.init(100);
		state = state_build;
		onEnterFrame = function() {
			this.bar.numm += this.konstSpeed+this._parent.buildSpeed/8;
			if (this.bar.numm >= 100 ) {this.endBuild()	}
			}
		if (!Enemy){bar._visible = true}
		
	}
	public function build(t:Number):Void 
	{
		//trace(mapX + "_" + mapY + " - " + t+" tip "+tip+"  s "+state);
		sel._visible = false;
		AdvBuild = false
		Kons["mcUp"]._visible = false;
		if ((tip == 1) || (tip == 4)) { return; }
		if (t == cGame.BuildT_Destroy) 
		{
			if (_parent.money < cGame.getCostBuild(t, _parent )) { return; }
			if (state == state_free) { return; }
			_parent.mapVArray[mapX][mapY] = 0;
			selected=false
			state = state_noUse
			if (tip == 3) { state = state_free }
			setKonsIcon(1)
			_parent.money -= cGame.getCostBuild(t, _parent )
			onEnterFrame = function() { }
			bar._visible = false
			return;
		}

		if (_parent.money >= cGame.getCostBuild(t, _parent )) { _parent.money -= cGame.getCostBuild(t, _parent ) } else { return; };
		_parent.mapVArray[mapX][mapY] = 0;
		konsTip = t;
		setKonsIcon(2)
		konstSpeed = cGame.tipSpeed[t];
		bar.init(100);
		state = state_build;
		Live = 30;
		if (konsTip == cGame.BuildT_BaseUB) { _parent.BaseUboat = true }
		if (t == cGame.BuildT_Kamuflag) {
			cGame.selectToBuild = 0;
			cGame.setMonitor(this.konsTip, this );
			konstSpeed = 100000;
			};
		
		
		onEnterFrame = function() {
			this.bar.numm += this.konstSpeed+this._parent.buildSpeed/8;
			if (this.bar.numm >= 100 ) {this.endBuild()	}
			}
		if (!Enemy){bar._visible = true}
		
		
	}
	public function endBuild() 
	{
		bar._visible = false;
		
		onEnterFrame=function(){}
		setKonsIcon(cGame.tipFrame[konsTip]);
		if (konsTip == cGame.BuildT_Radar) { _parent.Radar++ };
		if (konsTip == cGame.BuildT_Money) { _parent.MoneyBank++ };
		if (konsTip == cGame.BuildT_Build) { _parent.buildSpeed++ };
		if (konsTip == cGame.BuildT_Fuel) { _parent.HEbuild++ };
		if (konsTip == cGame.BuildT_BaseUB) { _parent.BaseCount++ };
		if (konsTip == cGame.BuildT_Base) { _parent.BaseCount++ };
		if (konsTip == cGame.BuildT_Kamuflag) { cSovetnik.b_kamuflag = false};
		
		setMaxLive();
		bar.init(Live)
		bar.numm=Live
		state = state_ready;
		if (konsTip == cGame.BuildT_SeaPlan) {
			state = state_free;
			dopTip = 9;
			}
	}
	
	public function setMaxLive() {
		Live = cGame.tipLive[konsTip] + _parent.buildSpeed * 10 
		if (AdvBuild){Live*=1.2}
	}
	public function get selected():Boolean { return state == state_SELECTED; }
	public function set selected(value:Boolean):Void 
	{
		state = state_SELECTED
		sel._visible=value
	}
	
}