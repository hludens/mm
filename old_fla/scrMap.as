/**
 * ...
 * @author ...
 */
class scrMap extends MovieClip
{
	
	public function scrMap() 
	{
	cInterf.curState=this	
	}
	
	public static function btBack() {
		cInterf.setState(cInterf.State_Start)
	}
	public static function btGo() {
		cInterf.setState(cInterf.State_Briff)
		
	}
	
}