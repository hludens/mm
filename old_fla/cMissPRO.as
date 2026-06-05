import flash.geom.Point;
/**
 * ...
 * @author ...
 */
class cMissPRO extends MovieClip
{
	public var tarx:Number
	public var tary:Number
	public var tFly:Number
	public var dx:Number
	public var dy:Number
	public var tar:cMissel
	public var grav:Number= 0.3
	private var myEffect:Number
	
	public function cMissPRO() 
	{
		
	}
	
	public function setTar(s:cMapEl, t:cMissel) 
	{
		tar = t;
		var p:Point= new Point(s._x, s._y)
		//s._parent.localToGlobal(p);
		//this._parent.globalToLocal(p);
		//this._x = p.x;
		//this._y = p.y;
		this._x = s.globalPoint.x
		this._y = s.globalPoint.y
		dy = 6
		
		myEffect = s._parent.HEbuild + s._parent.Radar / 2 + 5;
		
		tFly = int(Math.min(tar.tFly / 2, int(6 / grav)))
		var ty:Number = tar._y + tar.dy * tFly + tar.grav * tFly * tFly/2+random(30)+random(30)-30;
		dy = ((ty - this._y) - grav * tFly * tFly / 2) / tFly;
		dx = ((tar._x + tar.dx * tFly) - this._x + random(30) - 15) / tFly;
		
		if (s.AdvBuild) {
			this._y -= 8
			this._x += 2
			}
		onEnterFrame = fly;
		//trace("proSt" + tFly +" tar_y"+tar._y+" tx"+(this._y+tFly*dy +grav * tFly * tFly/2 )+" ty"+ty )
	}
	
	public function fly() 
	{
		tFly--
		dy += grav
		_x += dx;
		_y += dy;
		this._rotation =  180*(Math.atan2(dy,dx)+Math.PI/2)/Math.PI;
		
		if ((tFly <= 0)||(tar==null)) 
		{ 
			tar.tarPRO--
			if ((random(10) < myEffect)) { tar.destroy() };//&&(((tar._x - this._x) * (tar._x - this._x) + (tar._y - this._y) * (tar._y - this._y)) < 150)
			Boom()
		}
	}
	public function Boom() {
		onEnterFrame=function(){}
		var tt:Number = _parent.getNextHighestDepth()
		var bbb:MovieClip = _parent.attachMovie("BoomPRO", "rboom" + tt, tt);
		bbb._x = this._x;
		bbb._y = this._y;
		this.removeMovieClip()
		}
}