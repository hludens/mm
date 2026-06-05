/**
 * ...
 * @author ...
 */
class cMissel extends MovieClip
{
	public var tarx:Number
	public var tary:Number
	public var tFly:Number
	
	public var tarPRO:Number
	private var myEffect:Number
	
	public var dx:Number
	public var dy:Number
	public var tar:cMapEl
	public var grav:Number = 0.3
	public var Enemy:Boolean
	public function cMissel() 
	{

		dx = 0
		dy = -0.1
		tarPRO=0
		onEnterFrame=fly
		
	}
	
	public function setTar(s:cMapEl, t:cMapEl) 
	{
		myEffect=s._parent.HEbuild*12
		Enemy = t.Enemy;
		tar = t;
		this._x = s.globalPoint.x
		this._y = s.globalPoint.y
		if (s.Enemy){
			var mm:MovieClip = _parent.attachMovie("smokeStart", "str" + _parent.getNextHighestDepth(), _parent.getNextHighestDepth())
			mm._x = this._x
			mm._y = this._y
		}
		if (s.AdvBuild){this._y+=35}
		
		tarx = t.globalPoint.x
		tary = t.globalPoint.y
		var trr:Number = random(30) + 20;
		var t1:Number = int(Math.sqrt((this._y - trr) * 2 / grav))
		var t2:Number = int(Math.sqrt((tary - trr) * 2 / grav))
		tFly=t1+t2
		dy = -grav * t1
		dx = (tarx - this._x) / (t1 + t2)
		
		//tar._parent.PROStart(this,10)
		
		//trace(tar.mapX + " y=" + tar.mapY + "tarFFF" + tFly);
	}
	
	
	public function destroyTarget() 
	{
		onEnterFrame = function() { }
		
		tar._parent.setDemage(tar.mapX, tar.mapY, 100 + myEffect);
		
		if (tar.Live > 0) {
			var tt:Number = _parent.getNextHighestDepth()
			var bbb:MovieClip = _parent.attachMovie("boomMiss", "rboom" + tt, tt);	
			bbb._x = tar.globalPoint.x//this._x;
			bbb._y = tar.globalPoint.y//this._y;
			}
		else 
		{
			var tt:Number = _parent.getNextHighestDepth()
			var bbb:MovieClip = _parent.attachMovie("BoomPRO", "rboom" + tt, tt);	
			bbb._x = tar.globalPoint.x//this._x;
			bbb._y = tar.globalPoint.y//this._y;
		}
		this.removeMovieClip()
	}
	
	public function Boom() {
		onEnterFrame=function(){}
		var tt:Number = _parent.getNextHighestDepth()
		var bbb:MovieClip = _parent.attachMovie("BoomPRO", "rboom" + tt, tt);
		bbb._x = this._x;
		bbb._y = this._y;
		this.removeMovieClip()
		}
	
	
	public function destroy() 
	{
		onEnterFrame = function() { }
		this.removeMovieClip()
	}
	
	
	public function fly() {
		
		
		tFly--
		if (tFly > 50) {cPartSys.addPartMissel(this);}
		if ((tFly / 2 == int(tFly / 2))&&(tFly >10)) {tar._parent.PROStart(this, tFly) }
		dy += grav
		_x += dx
		_y += dy
		if (tFly <= 0) { destroyTarget() };
		this._rotation =  180*(Math.atan2(dy,dx)+Math.PI/2)/Math.PI;
		
		}
}