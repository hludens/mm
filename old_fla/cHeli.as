/**
 * ...
 * @author ...
 */
class cHeli extends MovieClip
{
	public var tar:cMapEl
	public var base:cMapEl
	public var tarGlobal:cMapEl
	public var tarHeli:cHeli
	
	private var xTar:Number
	private var yTar:Number
	private var live:Number
	private var fuel:Number
	
	private var dist:Number
	private var dx:Number
	private var dy:Number
	private var maxSpeed:Number
	private var fireMc:MovieClip
	
	private var destroyPower:Number
	

	public function cHeli() 
	{

	}
	
	
	public function init(startMap:cMapEl,tarMap:cMapEl) 
	{
		base=startMap
		fuel=200
		tar = tarMap;
		tarGlobal = tarMap;
		//var p:Point = new Point(startMap._x, startMap._y)
		//startMap._parent.localToGlobal(p)
		//_parent.globalToLocal(p)
		this._x = startMap.globalPoint.x//p.x
		this._y = startMap.globalPoint.y// p.y
		live = 100;
		maxSpeed = 3;
		dist=60
		destroyPower = 2;
		if (startMap.AdvBuild) 
		{
			dist+=10
			live = live * 1.5;
			fuel = fuel * 1.5;
			maxSpeed = 4
			destroyPower = 3;
		}
		fireMc = this["fireMC"];
		fireMc._visible=false
		setTar(tarMap)
	}
	
		public function init2(startMap:cMapEl,tarH:cHeli) 
	{
		base=startMap
		fuel=200
		tarHeli=tarH
		tarGlobal = undefined
		this._x = startMap.globalPoint.x//p.x
		this._y = startMap.globalPoint.y// p.y
		live = 100;
		maxSpeed = 3;
		dist=60
		destroyPower = 2;
		if (startMap.AdvBuild)
		{
			dist+=10
			live = live * 1.5;
			fuel = fuel * 1.5;
			maxSpeed = 4
			destroyPower = 3;
		}
		fireMc = this["fireMC"];
		fireMc._visible=false
		setTarHeli(tarH)
	}
	
	
	public function setTar(tarMap:cMapEl) {
		tar = tarMap
		
		//var p:Point= new Point(tarMap._x, tarMap._y)
		//tarMap._parent.localToGlobal(p)
		//_parent. globalToLocal(p)
		xTar = tar.globalPoint.x//p.x;
		yTar = tar.globalPoint.y//p.y;
		fireMc._visible = false;
		onEnterFrame=marsh
		}
		public function marsh() 
		{
			fuel--;
			rotateHeli()
			this._x += dx;
			this._y += dy;
			if ((Math.abs(xTar - _x) <  dist) && (Math.abs(yTar - _y)  < dist)) {	onEnterFrame = attak }
			if (fuel <= 0) {
				tarGlobal=base
				setTar(base)
				fireMc._visible = false;
				onEnterFrame = returnToBase
				//trace("returnTobase")
				}
			tar._parent.AttakZenit(this);
		}
		
	
		
		
		private function rotateHeli() {
			dx = Math.min(maxSpeed, Math.max( -maxSpeed, (this.xTar - this._x) / 3))	
			dy = Math.min(maxSpeed, Math.max( -maxSpeed, (this.yTar - this._y) / 3))	
			var ct:Number=1
			if (dx > 0) { ct++ }
			if (dy > 0) { ct += 2 }
			if (_currentframe != ct) { this.gotoAndStop(ct) }
		}
		

		public function returnToBase() 
		{
			rotateHeli()
			this._x += dx;
			this._y += dy;
			if ((Math.abs(xTar - _x) < dist/3) && (Math.abs(yTar - _y) < dist/3)) {	
				onEnterFrame = function() { };
					base.endBuild()
					base = null;
					tar = null;
					tarGlobal = null;
					this.removeMovieClip();
				}

		}
		
	
		
		
		public function setDemage(n:Number,atacMapEl:cMapEl) 
		{
			setTar(atacMapEl)
			var t:cMapEl = tar._parent.analizTar(tar, 1)
			live-= n
			if ((Math.abs(xTar - _x) < dist) && (Math.abs(yTar - _y) < dist)) {	onEnterFrame = attak }
			
			//trace("demage "+atacMapEl._name+"  l="+live)
			if (live <= 0) {Boom()}
		}
		
		public function Boom() {
			onEnterFrame = function() { };
			var tt:Number = _parent.getNextHighestDepth()
			var bbb:MovieClip = _parent.attachMovie("BoomPRO", "rboom" + tt, tt);
			bbb._x = this._x;
			bbb._y = this._y;
			tar = null;
			tarGlobal = null;
			this.removeMovieClip()
		}
		
		
		
		public function attak() 
		{
			rotateHeli();
			fireMc._visible=!fireMc._visible
			if ((Math.abs(xTar - _x) < dist) && (Math.abs(yTar - _y) < dist)) 
			{
				tar.demage(random(destroyPower/2)+destroyPower/2);
				if (tar.konsTip < 0) {
					//trace("Heli "+_name+" destroy "+tar.mapX+"_"+tar.mapY)
					if (tarGlobal == tar) { tarGlobal = tar._parent.analizTar(tar, 2) }
					setTar(tarGlobal);
					if (tarGlobal == undefined) {
						tarGlobal=base
						setTar(base)
						fireMc._visible=false
						onEnterFrame = returnToBase
						}
					//trace("Heli" + _name + " attak " + tar.konsTip + " l=" + tar.Live + "  cen=" + tar.temp + " xy=" +tar.mapX + "_" + tar.mapY);
				}
			}else {
				fireMc._visible=false
				onEnterFrame = marsh
			}
			tar._parent.AttakZenit(this)
		}
		
		private function GoToHeli() {
			if (!(tarHeli.live>0)) {
				if (tarGlobal == undefined) {
					tarGlobal = base;
					setTar(base)
					fireMc._visible=false
					onEnterFrame = returnToBase 
				} else { 
					setTar(tarGlobal) 
				}
				return;
			}
			this.xTar = tarHeli._x
			this.yTar = tarHeli._y
			rotateHeli();
			this._x += dx;
			this._y += dy;
			if ((Math.abs(xTar - _x) <   dist) && (Math.abs(yTar - _y) <  dist)) {	
				trace("===============setattakheli " + tarHeli);
				onEnterFrame = attakHeli; }
			tarHeli.base._parent.AttakZenit(this);
		}
		
		
		private function attakHeli() 
		{
			if (!(tarHeli.live>0)) {
				trace("HeliKaput");
				if (tarGlobal == undefined) {
					trace("returnToBase_Start"+base)
					tarGlobal=base
					setTar(base)
					fireMc._visible=false
					onEnterFrame = returnToBase 
				} else { 
					setTar(tarGlobal) 
				}
				return;
			}
			this.xTar = tarHeli._x
			this.yTar = tarHeli._y
			rotateHeli();	
			fireMc._visible = !fireMc._visible;
			
			if ((Math.abs(xTar - _x) < dist) && (Math.abs(yTar - _y) < dist)) 
			{
				tarHeli.demage(random(destroyPower * 2) + destroyPower * 2, this);
				trace("atak heli"+ tarHeli)
			}else {
				fireMc._visible=false
				onEnterFrame=GoToHeli
			}
			tarHeli.base._parent.AttakZenit(this);
		}
		
		public function demage(n:Number,atacMeHeli:cHeli) 
		{
			if(!(tarHeli.live>0)){
				setTarHeli(atacMeHeli);
				//var t:cMapEl = tarHeli.base._parent.analizTar(tar, 1);
				if ((Math.abs(xTar - _x) < dist) && (Math.abs(yTar - _y) < dist)) {	onEnterFrame = attakHeli }
			}
			live-= n
			if (live <= 0) {Boom()}
		}
		
		public function  setTarHeli(t:cHeli) 
		{
			trace("setTarHeli")
		tarHeli = t
		//fireMc._visible = false;
		this.xTar = tarHeli._x;
		this.yTar = tarHeli._y;
		onEnterFrame = GoToHeli;
		}
		
		
}