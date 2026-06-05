/**
 * ...
 * @author ...
 */
class cInterf extends MovieClip
{
	public static var curState:Object
	public static var curNumState:Number
	public static var State_Start:Number = 0
	public static var State_Map:Number = 1
	public static var State_Briff:Number = 2
	public static var State_InGame:Number = 3
	public static var State_Rez:Number = 4
	public static var State_Win:Number = 5
	public static var State_HTP:Number = 6
	
	
	public static var root:MovieClip
	
	public function cInterf() 
	{
		root=this
	}
	
	
	public static function setState(n:Number) 
	{
		if (curNumState == n) { return; }
		curNumState = n
		root["mcBlink"].gotoAndPlay(1);
		var a:Array=["lbStart","lbMap","lbBriff","lbInGame","lbRes","ibWin","lbHTP"]
		root.gotoAndStop(a[n]);
	}
	
	public static function LoadGame() 
	{
		
	}
	public static function SaveGame() 
	{
		
	}
	public static function ResetGame() 
	{
		
	}
	public static function CheckOldGame():Boolean 
	{
		return true;
	}

	
}