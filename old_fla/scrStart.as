/**
 * ...
 * @author ...
 */
class scrStart extends MovieClip
{
	
	public function scrStart() 
	{
		cInterf.curState = this;
	}
	
	
	public static function newGame() {
		if (cInterf.CheckOldGame()){cInterf.curState["mcWinMov"].gotoAndPlay(2)}else{YesBt()}
		
		
		}
		
	public static function YesBt() {
		cInterf.ResetGame()
		cInterf.SaveGame()
		cInterf.curState["mcWinMov"].gotoAndStop(1);
		cInterf.setState(cInterf.State_Map)
		}
	public static function NoBt() {
		
		cInterf.curState["mcWinMov"].gotoAndStop(1);
		}
	public static function btHTP() {
			cInterf.setState(cInterf.State_HTP)
		}
	public static function contGame() {
		cInterf.ResetGame()
		cInterf.LoadGame()
		cInterf.setState(cInterf.State_Map)
		}
}