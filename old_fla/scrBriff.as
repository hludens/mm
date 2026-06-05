/**
 * ...
 * @author ...
 */
class scrBriff extends MovieClip
{
	
	public function scrBriff() 
	{
	cInterf.curState=this	
	}
	
	public static function btBack() {
		cInterf.setState(cInterf.State_Map)
	}
	public static function btSkip() {
		cInterf.setState(cInterf.State_InGame)

	}
	
}