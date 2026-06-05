import flash.geom.Point;
/**
 * ...
 * @author ...
 */
class cMapEl1 extends MovieClip
{
	
	private var _KonsMC:MovieClip
	private var _selMC:MovieClip
	private var _sel:Boolean
	private var _state:Number
	private var _konstSpeed:Number
	
	public var bar:CBar
	public var tipEart:Number
	public var dopTip:Number
	
	public var mapX:Number
	public var mapY:Number
	
	public var Live:Number
	public var temp:Number	
	
	public var  globalPoint:Point
	private var  TempGlobalPoint:Point
	
	public var AdvBuild:Boolean
	public var Enemy:Boolean;
	
	
	public function cMapEl1() 
	{
		AdvBuild = false;
		Enemy = false;
		bar = this["bar_mc"];
		_KonsMC = this["constr_mc"];
		
		_sel = this["selMc"];
		selected=false
		_KonsMC.gotoAndStop(1)
		_KonsMC["mcFireZen"]._visible = false
		_KonsMC["mcUp"]._visible = false;
		
		
		bar._visible = false;
	}
	
	
	
	
	//=============================================Boevka===================================
		public function StartMissel(tar:cMapEl) {
		if (tar == null) { return; }
		if (state ==cSt.aLancher)  {
			selected=false
			state =cSt.aLancherReload
			bar.init(100)
			if (AdvBuild) { bar.MaxZn -= 20 };
			onEnterFrame = function() {
				this.bar.numm += this._parent.getSpeedReload()
				if (this.bar.numm >= this.bar.MaxZn ) {this.state=cSt.aLancher}
			}
			maskingPoint();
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
		if (state==cSt.aVpp ) {
			selected=false
			state =cSt.aVppEmpty;
			maskingPoint()
			cGame.goHeli(this, tar)
			globalPoint=TempGlobalPoint.clone()
		}
	}
	
	public function buildHeli() 
	{
		if (state!= cSt.aVppEmpty) { return; }
		if (_parent.money >= cGame.getCostBuild(cGame.BuildT_Heli,_parent)) { _parent.money -= cGame.getCostBuild(cGame.BuildT_Heli,_parent)} else { return; };
		selected = false;
		bar.init(100);
		state = cSt.aVppBuild;
		onEnterFrame = function() {
			this.bar.numm += _parent.getSpeedBuildHeli();
			if (this.bar.numm >=this.bar.MaxZn ) {this.state = cSt.aVpp}
		}
	}
	public function StartPRO(tar:cMissel) {
		if (tar == null) { return; }
		if (state != cSt.dPRO) {return; }
		setVis()
		selected=false
		state = cSt.dPROReload
		bar.init(100)
		onEnterFrame = function() {
			this.bar.numm += this._parent.getSpeedReloadPRO()
			if (this.bar.numm >= 100 ) {this.state = cSt.dPRO}
		}
		cGame.firePRO(this, tar)
		if (AdvBuild) {
			AdvBuild = false;
			cGame.firePRO(this, tar);
			AdvBuild = true;
		}
	}
	
	//-----------------------------------------------Seter Getter
	public function set state(value:Number):Void //set State 0-4 Eart 10-29 Build 30-35 - Sovetnik
	{
	_state=value	
	}
	public function get state():Number { return _state; }
	public function get state4CPU():Number { return _state; }
	
	public function set selected(value:Boolean):Void 
	{
	if (!Enemy) { _selMC._visible = value };
	_sel = value;
	}
	public function get selected():Boolean { return _sel; }
	
	
	public function maskingPoint() 
	{
		if ((!getVis())&&Enemy) 
		{
		globalPoint= _parent.getMapEl(Math.max(0,int(mapX+random(5)-4)),Math.max(int(mapY+random(5)-4),0)).globalPoint.clone()
		}
	}
	public function setVis() 
	{
		_parent.mapVArray[mapX][mapY] = 1;
		state=state
		_KonsMC["mcUp"]._visible = AdvBuild;
	}
	
	public function getVis():Boolean 
	{
		return (_parent.mapVArray[mapX][mapY] == 1);
	}
	
	
}