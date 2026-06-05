/**
 * ...
 * @author ...
 */
class cPartSys
{
	public var dx:Number 
	public var liv:Number 
	public var dy:Number 
	public var dr:Number 
	public var ds:Number 
	public var da:Number
	public var mc:MovieClip
	public static var arrPart:Array=[]
	public static var rootMc:MovieClip
	public function cPartSys() 
	{
		
	}
	
	public static function init(_mc:MovieClip) 
	{
		arrPart = [];
		rootMc = _mc;
	}
	
	public static function update()
	{
		for (var i:Number = 0; i < arrPart.length; i++) 
		{
			arrPart[i].updatePart(i);
		}
	}
	public static function addPartMissel(root:MovieClip) {
		//			x		y		r			   s  a   l dx dy dr 	    
		addPart(root._x, root._y, root._rotation, 30, 90, 15, 0, -1, 0, 8, -5, "smoke1")
		//addPart(root._x, root._y, random(180), 30, 90, 15, random(3), -random(3), 3, 8, -5, "smoke1")
		//addPart(root._x, root._y, random(180), 30, 90, 15, -random(3), -random(4), 4, 8, -5, "smoke1")
		//addPart(root._x, root._y, random(180), 30, 90, 15, 0, -random(3), 3, 8, -5, "smoke1")
		//addPart(root._x+5, root._y+5, random(180), 80, 100, 15, 0, -1, 5, 5, -5, "smoke1")
		//root._rotation
	}
	
	public function updatePart(nn:Number) 
	{
		liv--
		mc._x += dx;
		mc._y += dy;
		mc._rotation += dr;
		mc._xscale += ds;
		mc._yscale += ds;
		mc._alpha += da;
		if (liv <= 0) {
			mc.removeMovieClip()
			mc = null;
			arrPart.splice(nn,1)
			}
	}
	
	public static function addPart(x,y,r,s,a,l,_dx,_dy,_dr,_ds,_da,_mcType:String) 
	{
		var newPart:cPartSys=new cPartSys()
		newPart.dx = _dx;
		newPart.dy = _dy;
		newPart.dr = _dr;
		newPart.ds = _ds;
		newPart.da = _da;
		newPart.mc = rootMc.attachMovie(_mcType,"part"+rootMc.getNextHighestDepth(),rootMc.getNextHighestDepth());
		newPart.mc._x = x;
		newPart.mc._y = y;
		newPart.mc._rotation = r;
		newPart.mc._xscale = s;
		newPart.mc._yscale = s;
		newPart.mc._alpha = a;
		newPart.liv = l;
		arrPart.push(newPart)
	}
	
	
	
	
	
	
	public static function clear() 
	{
		
	}
}